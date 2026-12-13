import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth, HttpError } from '../auth.js';
import { formatMatch, formatMessage, MATCH_SELECT } from '../format.js';
import { emitToUser, sendMessage } from '../realtime.js';

// Chats only exist for accepted duo posts (one chat per duo_matches row).
// There are no direct messages: every route checks that you are one of the two players.
const router = Router();
router.use(requireAuth);

const CHAT_LIST_SELECT = MATCH_SELECT.replace('FROM duo_matches m', `,
    lm.id AS last_id, lm.body AS last_body, lm.sender_id AS last_sender, lm.created_at AS last_at,
    (SELECT COUNT(*) FROM chat_messages c
       WHERE c.match_id = m.id AND c.sender_id <> ?
         AND c.id > COALESCE((SELECT r.last_read_message_id FROM chat_reads r WHERE r.match_id = m.id AND r.user_id = ?), 0)
    ) AS unread
  FROM duo_matches m
  LEFT JOIN chat_messages lm ON lm.id = (SELECT MAX(id) FROM chat_messages x WHERE x.match_id = m.id)`);

function formatChat(row, userId) {
  return {
    ...formatMatch(row, userId),
    lastMessage: row.last_id ? { id: row.last_id, body: row.last_body, senderId: row.last_sender, createdAt: row.last_at } : null,
    unread: Number(row.unread),
  };
}

async function loadMatchForUser(matchId, userId) {
  const [row] = await query(`${MATCH_SELECT} WHERE m.id = ?`, [matchId]);
  if (!row) throw new HttpError(404, 'That chat does not exist.');
  if (row.poster_id !== userId && row.accepter_id !== userId) throw new HttpError(403, 'You are not part of this chat.');
  return row;
}

// Chat history: all of the signed-in player's chats, most recent activity first, with unread counts.
router.get('/', async (req, res, next) => {
  try {
    const rows = await query(
      `${CHAT_LIST_SELECT} WHERE m.poster_id = ? OR m.accepter_id = ?
       ORDER BY COALESCE(lm.created_at, m.created_at) DESC, m.id DESC LIMIT 200`,
      [req.userId, req.userId, req.userId, req.userId],
    );
    const chats = rows.map((r) => formatChat(r, req.userId));
    res.json({ chats, unreadTotal: chats.reduce((n, c) => n + c.unread, 0) });
  } catch (err) { next(err); }
});

// One chat with its messages (newest 500).
router.get('/:id', async (req, res, next) => {
  try {
    const row = await loadMatchForUser(Number(req.params.id), req.userId);
    const msgs = await query(
      'SELECT * FROM (SELECT * FROM chat_messages WHERE match_id = ? ORDER BY id DESC LIMIT 500) t ORDER BY id ASC',
      [row.match_id],
    );
    res.json({ match: formatMatch(row, req.userId), messages: msgs.map(formatMessage) });
  } catch (err) { next(err); }
});

// Mark everything in a chat as read (called when the chat is open on screen).
router.post('/:id/read', async (req, res, next) => {
  try {
    const row = await loadMatchForUser(Number(req.params.id), req.userId);
    const [{ maxId }] = await query('SELECT COALESCE(MAX(id), 0) AS maxId FROM chat_messages WHERE match_id = ?', [row.match_id]);
    await query(
      `INSERT INTO chat_reads (match_id, user_id, last_read_message_id) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE last_read_message_id = GREATEST(last_read_message_id, VALUES(last_read_message_id))`,
      [row.match_id, req.userId, maxId],
    );
    emitToUser(req.userId, 'chat:read', { matchId: row.match_id }); // keeps other open tabs in sync
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Send a message over HTTP (the app normally uses the socket event "chat:send").
router.post('/:id/messages', async (req, res, next) => {
  try {
    const result = await sendMessage(Number(req.params.id), req.userId, req.body.body);
    if (result.error) return res.status(400).json({ error: result.error });
    res.status(201).json(result.message);
  } catch (err) { next(err); }
});

export default router;
