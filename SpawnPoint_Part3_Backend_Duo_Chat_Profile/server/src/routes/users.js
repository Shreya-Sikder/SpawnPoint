import { Router } from 'express';
import { query } from '../db.js';
import { requireAuth } from '../auth.js';
import { formatMatch, MATCH_SELECT } from '../format.js';
import { loadAccount } from '../accounts.js';

const router = Router();

// A player's public profile with their "Duo interactions" history.
router.get('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const user = await loadAccount(id);
    if (!user) return res.status(404).json({ error: 'That player does not exist.' });

    const rows = await query(
      `${MATCH_SELECT} WHERE m.poster_id = ? OR m.accepter_id = ? ORDER BY m.created_at DESC LIMIT 100`,
      [id, id],
    );
    const [{ live }] = await query(
      "SELECT COUNT(*) AS live FROM duo_posts WHERE user_id = ? AND status = 'live'",
      [id],
    );

    res.json({
      user,
      isMe: id === req.userId,
      stats: { duos: rows.length, livePosts: Number(live) },
      // formatMatch from the profile owner's point of view, so "partner" is the other player.
      interactions: rows.map((r) => {
        const m = formatMatch(r, id);
        return { ...m, canOpenChat: r.poster_id === req.userId || r.accepter_id === req.userId };
      }),
    });
  } catch (err) { next(err); }
});

export default router;
