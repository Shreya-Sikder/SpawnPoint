// Valorant ranks, roles and servers. Keep in sync with server/src/ranks.js.
export const TIERS = [
  { name: 'Iron', color: '#8B8E96' },
  { name: 'Bronze', color: '#C08250' },
  { name: 'Silver', color: '#BFC7D1' },
  { name: 'Gold', color: '#E8BE45' },
  { name: 'Platinum', color: '#45C2CE' },
  { name: 'Diamond', color: '#C493F5' },
  { name: 'Ascendant', color: '#45D088' },
  { name: 'Immortal', color: '#F05A6E' },
  { name: 'Radiant', color: '#F7E28A' },
];
export const ROLES = ['Duelist', 'Initiator', 'Controller', 'Sentinel', 'Flex'];
export const SERVERS = ['Mumbai', 'Singapore'];
export const NOTE_MAX = 60;

export const tierColor = (name) => TIERS.find((t) => t.name === name)?.color || '#A9ACB4';
export const tierIcon = (name) => `/assets/ranks/${String(name).toLowerCase()}.png`;
export const tierIndex = (name) => TIERS.findIndex((t) => t.name === name);

export const GAMES = {
  valorant: { name: 'Valorant', logo: '/assets/games/valorant.png', color: '#FF4655', logoHeight: 34 },
  eafc: { name: 'EA FC', logo: '/assets/games/eafc.png', color: '#5B8CFF', logoHeight: 22 },
  pubgm: { name: 'PUBG Mobile', logo: '/assets/games/pubg-mobile.png', color: '#F2A900', logoHeight: 34 },
};
