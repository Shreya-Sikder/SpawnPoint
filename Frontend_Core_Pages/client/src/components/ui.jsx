import { tierColor, tierIcon } from '../lib/ranks.js';

export function Avatar({ user, size = 40, radius = 12 }) {
  const style = { width: size, height: size, borderRadius: radius, fontSize: Math.round(size * 0.34) };
  if (user?.avatarUrl) return <img className="avatar" src={user.avatarUrl} alt="" style={style} referrerPolicy="no-referrer" />;
  const initials = (user?.gamerTag || '?').replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase();
  return <span className="avatar avatar-initials" style={style} aria-hidden="true">{initials}</span>;
}

/** "Diamond 2" with the rank icon, tinted in the rank's colour. */
export function RankChip({ tier, label, size = 'md' }) {
  const color = tierColor(tier);
  return (
    <span className={`rank-chip rank-chip-${size}`} style={{ color, background: `${color}1F` }}>
      <img src={tierIcon(tier)} alt="" />
      {label || tier}
    </span>
  );
}

export function Spinner({ label = 'Loading' }) {
  return <div className="spinner" role="status" aria-label={label} />;
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return <p className="error-note" role="alert">{children}</p>;
}
