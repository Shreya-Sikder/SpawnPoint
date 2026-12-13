// 16 built-in avatars in client/public/assets/avatars. Every new account gets one at random.
export const AVATAR_COUNT = 16;

export function randomAvatar() {
  const n = 1 + Math.floor(Math.random() * AVATAR_COUNT);
  return `/assets/avatars/avatar-${String(n).padStart(2, '0')}.svg`;
}
