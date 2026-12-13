import { Server } from 'socket.io';
import { config } from './config.js';
import { verifyToken } from './auth.js';
import { query } from './db.js';
import { formatMessage } from './format.js';

let io = null;

export const MESSAGE_MAX = 500;

/** Everyone connected sees feed changes. */
export function broadcast(event, data) {
  io?.emit(event, data);
}

/** Each signed-in socket joins the room "user:<id>", so we can reach a player on every open tab. */
export function emitToUser(userId, event, data) {
  io?.to(`user:${userId}`).emit(event, data);
}

async function matchFor(matchId, userId) {
  const [m] = await query('SELECT id, poster_id, accepter_id FROM duo_matches WHERE id = ?', [matchId]);
  if (!m || (m.poster_id !== userId && m.accepter_id !== userId)) return null;
  return m;
}

/** Saves a chat message and delivers it to both players. Used by the socket and the REST fallback. */
export async function sendMessage(matchId, senderId, rawBody) {
  const body = String(rawBody || '').trim();
  if (!body) return { error: 'Type a message first.' };
  if (body.length > MESSAGE_MAX) return { error: `Messages can be up to ${MESSAGE_MAX} characters.` };
  const m = await matchFor(matchId, senderId);
  if (!m) return { error: 'You are not part of this chat.' };
  const r = await query('INSERT INTO chat_messages (match_id, sender_id, body) VALUES (?, ?, ?)', [m.id, senderId, body]);
  const [row] = await query('SELECT * FROM chat_messages WHERE id = ?', [r.insertId]);
  const msg = formatMessage(row);
  emitToUser(m.poster_id, 'chat:message', msg);
  emitToUser(m.accepter_id, 'chat:message', msg);
  return { message: msg };
}

export function attachRealtime(httpServer) {
  io = new Server(httpServer, { cors: { origin: config.clientOrigin } });

  // The client passes its JWT when it connects: io(url, { auth: { token } })
  io.use((socket, next) => {
    const userId = verifyToken(socket.handshake.auth?.token);
    if (!userId) return next(new Error('unauthorized'));
    socket.data.userId = userId;
    next();
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;
    socket.join(`user:${userId}`);
    const seen = () => query('UPDATE users SET last_seen_at = NOW() WHERE id = ?', [userId]).catch(() => {});
    seen();
    socket.on('disconnect', seen);

    socket.on('chat:send', async (payload, ack) => {
      try {
        const result = await sendMessage(Number(payload?.matchId), userId, payload?.body);
        if (typeof ack === 'function') ack(result);
      } catch (err) {
        console.error(err);
        if (typeof ack === 'function') ack({ error: 'Message not sent. Try again.' });
      }
    });

    // Lets the other player see "typing…"
    socket.on('chat:typing', async (payload) => {
      const m = await matchFor(Number(payload?.matchId), userId).catch(() => null);
      if (!m) return;
      const other = m.poster_id === userId ? m.accepter_id : m.poster_id;
      emitToUser(other, 'chat:typing', { matchId: m.id, userId });
    });
  });

  return io;
}
