// Allowed values for a Valorant duo post. Other games get their own lists when they launch.
export const VALORANT = {
  tiers: ['Iron', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Ascendant', 'Immortal', 'Radiant'],
  roles: ['Duelist', 'Initiator', 'Controller', 'Sentinel', 'Flex'],
  servers: ['Mumbai', 'Singapore'],
};

export const NOTE_MAX = 60;

/** Checks a new post's fields. Returns { value } or { error }. */
export function validatePost(body) {
  const tier = String(body.rankTier || '');
  const role = String(body.role || '');
  const server = String(body.server || '');
  const note = String(body.note || '').trim();
  const hasMic = body.hasMic !== false;

  if (!VALORANT.tiers.includes(tier)) return { error: 'Pick your rank.' };
  let division = null;
  if (tier !== 'Radiant') {
    division = Number(body.rankDivision);
    if (![1, 2, 3].includes(division)) return { error: 'Pick your division (1, 2 or 3).' };
  }
  if (!VALORANT.roles.includes(role)) return { error: 'Pick a role.' };
  if (!VALORANT.servers.includes(server)) return { error: 'Pick a server.' };
  if (note.length > NOTE_MAX) return { error: `Keep the note under ${NOTE_MAX} characters.` };

  return { value: { tier, division, role, server, note: note || null, hasMic } };
}

export function rankLabel(tier, division) {
  return division ? `${tier} ${division}` : tier;
}
