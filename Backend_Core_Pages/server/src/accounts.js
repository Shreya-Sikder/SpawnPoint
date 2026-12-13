import { query } from './db.js';
import { VALORANT, rankLabel } from './ranks.js';

const TAG_RE = /^[A-Za-z0-9._]{3,32}$/;
const RIOT_ID_RE = /^[^#]{3,16}#[A-Za-z0-9]{3,5}$/;

function gameProfile(row) {
  return {
    inGameName: row.in_game_name || null,
    rankTier: row.rank_tier || null,
    rankDivision: row.rank_division ?? null,
    rank: row.rank_tier ? rankLabel(row.rank_tier, row.rank_division) : null,
    mainRole: row.main_role || null,
    server: row.server || null,
  };
}

/** Everything about a player's account. includePrivate adds the email (only for the player themself). */
export async function loadAccount(userId, { includePrivate = false } = {}) {
  const [u] = await query('SELECT * FROM users WHERE id = ?', [userId]);
  if (!u) return null;
  const games = await query('SELECT * FROM player_game_profiles WHERE user_id = ?', [userId]);
  const account = {
    id: u.id,
    gamerTag: u.gamer_tag,
    displayName: u.display_name,
    avatarUrl: u.avatar_url || null,
    city: u.city || null,
    bio: u.bio || null,
    memberSince: u.created_at,
    lastSeenAt: u.last_seen_at,
    games: Object.fromEntries(games.map((g) => [g.game_id, gameProfile(g)])),
  };
  if (includePrivate) account.email = u.email || null;
  return account;
}

/** Checks an "Edit profile" form. Returns { value } or { error }. */
export function validateAccount(body) {
  const gamerTag = String(body.gamerTag ?? '').trim();
  const displayName = String(body.displayName ?? '').trim();
  const city = String(body.city ?? '').trim();
  const bio = String(body.bio ?? '').trim();
  if (!TAG_RE.test(gamerTag)) return { error: 'Gamer tags use 3–32 letters, numbers, dots or underscores.' };
  if (displayName.length < 2 || displayName.length > 100) return { error: 'Enter your name (2–100 characters).' };
  if (city.length > 60) return { error: 'Keep the city under 60 characters.' };
  if (bio.length > 200) return { error: 'Keep the bio under 200 characters.' };

  const v = body.games?.valorant || {};
  const inGameName = String(v.inGameName ?? '').trim();
  const rankTier = v.rankTier ? String(v.rankTier) : null;
  const mainRole = v.mainRole ? String(v.mainRole) : null;
  const server = v.server ? String(v.server) : null;
  let rankDivision = null;
  if (inGameName && !RIOT_ID_RE.test(inGameName)) return { error: 'Riot ID looks like name#TAG, for example lilzahzah#BD1.' };
  if (rankTier && !VALORANT.tiers.includes(rankTier)) return { error: 'Pick a Valorant rank from the list.' };
  if (rankTier && rankTier !== 'Radiant') {
    rankDivision = Number(v.rankDivision);
    if (![1, 2, 3].includes(rankDivision)) return { error: 'Pick your division (1, 2 or 3).' };
  }
  if (mainRole && !VALORANT.roles.includes(mainRole)) return { error: 'Pick a role from the list.' };
  if (server && !VALORANT.servers.includes(server)) return { error: 'Pick Mumbai or Singapore.' };

  return {
    value: {
      gamerTag, displayName, city: city || null, bio: bio || null,
      valorant: { inGameName: inGameName || null, rankTier, rankDivision, mainRole, server },
    },
  };
}

export async function saveAccount(conn, userId, v) {
  await conn.query('UPDATE users SET gamer_tag = ?, display_name = ?, city = ?, bio = ? WHERE id = ?',
    [v.gamerTag, v.displayName, v.city, v.bio, userId]);
  const g = v.valorant;
  await conn.query(
    `INSERT INTO player_game_profiles (user_id, game_id, in_game_name, rank_tier, rank_division, main_role, server)
     VALUES (?, 'valorant', ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE in_game_name = VALUES(in_game_name), rank_tier = VALUES(rank_tier),
       rank_division = VALUES(rank_division), main_role = VALUES(main_role), server = VALUES(server)`,
    [userId, g.inGameName, g.rankTier, g.rankDivision, g.mainRole, g.server],
  );
}
