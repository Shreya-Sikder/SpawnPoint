import { Router } from 'express';
import { config } from '../config.js';
import { query, transaction } from '../db.js';
import { requireAuth, HttpError } from '../auth.js';
import { validatePost } from '../ranks.js';
import { formatPost, formatMatch, formatMessage, POST_SELECT, MATCH_SELECT } from '../format.js';
import { broadcast, emitToUser, sendMessage } from '../realtime.js';

const router = Router();

// ---- Games ---------------------------------------------------------------
router.get('/games', async (req, res, next) => {
  try {
    const rows = await query('SELECT * FROM games ORDER BY sort_order');
    res.json(rows.map((g) => ({ id: g.id, name: g.name, isActive: !!g.is_active })));
  } catch (err) { next(err); }
});

// ---- Posts ---------------------------------------------------------------

// The public list: live posts for one game, newest first.
router.get('/posts', requireAuth, async (req, res, next) => {
  try {
    const game = String(req.query.game || 'valorant');
    const rows = await query(
      `${POST_SELECT} WHERE p.game_id = ? AND p.status = 'live' AND p.created_at >= NOW() - INTERVAL ? MINUTE
       ORDER BY p.created_at DESC LIMIT 100`,
      [game, config.postTtlMinutes],
    );
    res.json(rows.map(formatPost));
  } catch (err) { next(err); }
});

// The signed-in player's own live post for a game (or null).
router.get('/posts/mine', requireAuth, async (req, res, next) => {
  try {
    const game = String(req.query.game || 'valorant');
    const [row] = await query(
      `${POST_SELECT} WHERE p.user_id = ? AND p.game_id = ? AND p.status = 'live'
       AND p.created_at >= NOW() - INTERVAL ? MINUTE ORDER BY p.created_at DESC LIMIT 1`,
      [req.userId, game, config.postTtlMinutes],
    );
    res.json(row ? formatPost(row) : null);
  } catch (err) { next(err); }
});

router.post('/posts', requireAuth, async (req, res, next) => {
  try {
    const game = String(req.body.game || '');
    const [g] = await query('SELECT * FROM games WHERE id = ?', [game]);
    if (!g) return res.status(400).json({ error: 'Pick a game.' });
    if (!g.is_active) return res.status(400).json({ error: `${g.name} duo finder is coming soon.` });

    const { value: v, error } = validatePost(req.body);
    if (error) return res.status(400).json({ error });

    const post = await transaction(async (conn) => {
      // One live post per player per game. Lock the player's rows so two quick clicks can't create two posts.
      const [existing] = await conn.query(
        `SELECT id FROM duo_posts WHERE user_id = ? AND game_id = ? AND status = 'live'
         AND created_at >= NOW() - INTERVAL ? MINUTE FOR UPDATE`,
        [req.userId, game, config.postTtlMinutes],
      );
      if (existing.length) throw new HttpError(409, `You already have a live ${g.name} post. Remove it before posting again.`);
      const [r] = await conn.query(
        `INSERT INTO duo_posts (user_id, game_id, rank_tier, rank_division, role, server, has_mic, note)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.userId, game, v.tier, v.division, v.role, v.server, v.hasMic ? 1 : 0, v.note],
      );
      const [[row]] = await conn.query(`${POST_SELECT} WHERE p.id = ?`, [r.insertId]);
      return formatPost(row);
    });

    broadcast('post:new', post);
    res.status(201).json(post);
  } catch (err) { next(err); }
});

// The poster takes their post down.
router.delete('/posts/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [post] = await query('SELECT * FROM duo_posts WHERE id = ?', [id]);
    if (!post) return res.status(404).json({ error: 'That post no longer exists.' });
    if (post.user_id !== req.userId) return res.status(403).json({ error: 'You can only remove your own post.' });
    if (post.status !== 'live') return res.status(409).json({ error: 'This post is already closed.' });
    await query("UPDATE duo_posts SET status = 'removed', closed_at = NOW() WHERE id = ?", [id]);
    broadcast('post:removed', { id, game: post.game_id, reason: 'removed' });
    res.json({ ok: true });
  } catch (err) { next(err); }
});

// Accept a post: it leaves the public list, a match (chat) is created for both players.
router.post('/posts/:id/accept', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const matchId = await transaction(async (conn) => {
      // FOR UPDATE locks the row, so if two players accept at the same moment only one wins.
      const [[post]] = await conn.query('SELECT * FROM duo_posts WHERE id = ? FOR UPDATE', [id]);
      if (!post) throw new HttpError(404, 'That post no longer exists.');
      if (post.user_id === req.userId) throw new HttpError(400, 'You can’t accept your own post.');
      if (post.status !== 'live') throw new HttpError(409, 'Someone else already accepted this post.');
      await conn.query("UPDATE duo_posts SET status = 'matched', closed_at = NOW() WHERE id = ?", [id]);
      const [r] = await conn.query(
        'INSERT INTO duo_matches (post_id, poster_id, accepter_id) VALUES (?, ?, ?)',
        [id, post.user_id, req.userId],
      );
      return r.insertId;
    });

    const [row] = await query(`${MATCH_SELECT} WHERE m.id = ?`, [matchId]);
    broadcast('post:removed', { id, game: row.game_id, reason: 'matched' });
    emitToUser(row.poster_id, 'match:created', formatMatch(row, row.poster_id));
    emitToUser(row.accepter_id, 'match:created', formatMatch(row, row.accepter_id));
    res.status(201).json(formatMatch(row, req.userId));
  } catch (err) { next(err); }
});

// ---- Matches and chat ------------------------------------------------------

// The signed-in player's matches, newest first (used for the open-chats list).
router.get('/matches', requireAuth, async (req, res, next) => {
  try {
    const rows = await query(
      `${MATCH_SELECT} WHERE m.poster_id = ? OR m.accepter_id = ? ORDER BY m.created_at DESC LIMIT 50`,
      [req.userId, req.userId],
    );
    res.json(rows.map((r) => formatMatch(r, req.userId)));
  } catch (err) { next(err); }
});

async function loadMatchForUser(matchId, userId) {
  const [row] = await query(`${MATCH_SELECT} WHERE m.id = ?`, [matchId]);
  if (!row) throw new HttpError(404, 'That chat does not exist.');
  if (row.poster_id !== userId && row.accepter_id !== userId) throw new HttpError(403, 'You are not part of this chat.');
  return row;
}

router.get('/matches/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await loadMatchForUser(Number(req.params.id), req.userId);
    const msgs = await query('SELECT * FROM chat_messages WHERE match_id = ? ORDER BY id ASC LIMIT 500', [row.match_id]);
    res.json({ match: formatMatch(row, req.userId), messages: msgs.map(formatMessage) });
  } catch (err) { next(err); }
});

// REST fallback for sending (the client normally uses the socket event "chat:send").
router.post('/matches/:id/messages', requireAuth, async (req, res, next) => {
  try {
    const result = await sendMessage(Number(req.params.id), req.userId, req.body.body);
    if (result.error) return res.status(400).json({ error: result.error });
    res.status(201).json(result.message);
  } catch (err) { next(err); }
});

// ---- Expiry job ------------------------------------------------------------

/** Marks old live posts as expired and tells clients to drop them. Runs every minute. */
export async function expireOldPosts() {
  const rows = await query(
    "SELECT id, game_id FROM duo_posts WHERE status = 'live' AND created_at < NOW() - INTERVAL ? MINUTE",
    [config.postTtlMinutes],
  );
  if (!rows.length) return;
  await query(`UPDATE duo_posts SET status = 'expired', closed_at = NOW() WHERE id IN (?)`, [rows.map((r) => r.id)]);
  rows.forEach((r) => broadcast('post:removed', { id: r.id, game: r.game_id, reason: 'expired' }));
}

export default router;
