import { rankLabel } from './ranks.js';

export function publicUser(row, prefix = '') {
  return {
    id: row[`${prefix}id`],
    gamerTag: row[`${prefix}gamer_tag`],
    displayName: row[`${prefix}display_name`],
    avatarUrl: row[`${prefix}avatar_url`] || null,
    city: row[`${prefix}city`] || null,
  };
}

/** A duo_posts row joined with its poster (columns u_*). */
export function formatPost(row) {
  return {
    id: row.id,
    game: row.game_id,
    rankTier: row.rank_tier,
    rankDivision: row.rank_division,
    rank: rankLabel(row.rank_tier, row.rank_division),
    role: row.role,
    server: row.server,
    hasMic: !!row.has_mic,
    note: row.note,
    status: row.status,
    createdAt: row.created_at,
    user: publicUser(row, 'u_'),
  };
}

export const POST_SELECT = `
  SELECT p.*, u.id AS u_id, u.gamer_tag AS u_gamer_tag, u.display_name AS u_display_name,
         u.avatar_url AS u_avatar_url, u.city AS u_city
  FROM duo_posts p JOIN users u ON u.id = p.user_id`;

/** A duo_matches row joined with its post, poster (pu_*) and accepter (au_*). */
export const MATCH_SELECT = `
  SELECT m.id AS match_id, m.created_at AS matched_at, m.poster_id, m.accepter_id,
         p.id, p.game_id, p.rank_tier, p.rank_division, p.role, p.server, p.has_mic, p.note, p.status, p.created_at,
         pu.id AS pu_id, pu.gamer_tag AS pu_gamer_tag, pu.display_name AS pu_display_name, pu.avatar_url AS pu_avatar_url, pu.city AS pu_city,
         au.id AS au_id, au.gamer_tag AS au_gamer_tag, au.display_name AS au_display_name, au.avatar_url AS au_avatar_url, au.city AS au_city
  FROM duo_matches m
  JOIN duo_posts p ON p.id = m.post_id
  JOIN users pu ON pu.id = m.poster_id
  JOIN users au ON au.id = m.accepter_id`;

/** viewerId decides who "partner" is and whether the viewer posted or accepted. */
export function formatMatch(row, viewerId) {
  const poster = publicUser(row, 'pu_');
  const accepter = publicUser(row, 'au_');
  const viewerPosted = row.poster_id === viewerId;
  return {
    id: row.match_id,
    matchedAt: row.matched_at,
    game: row.game_id,
    rank: rankLabel(row.rank_tier, row.rank_division),
    rankTier: row.rank_tier,
    role: row.role,
    server: row.server,
    hasMic: !!row.has_mic,
    note: row.note,
    poster,
    accepter,
    viewerRole: viewerId == null ? null : viewerPosted ? 'posted' : row.accepter_id === viewerId ? 'accepted' : null,
    partner: viewerId == null ? null : viewerPosted ? accepter : poster,
  };
}

export function formatMessage(row) {
  return { id: row.id, matchId: row.match_id, senderId: row.sender_id, body: row.body, createdAt: row.created_at };
}
