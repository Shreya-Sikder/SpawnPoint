import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, timeAgo } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useSocketEvent } from '../lib/realtime.jsx';
import { GAMES, ROLES, SERVERS, TIERS, tierIcon } from '../lib/ranks.js';
import { Avatar, ErrorNote, RankChip, Spinner } from '../components/ui.jsx';

const monthYear = (v) => new Date(v).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

function EditProfile({ user, onSaved, onCancel }) {
  const v = user.games?.valorant || {};
  const [f, setF] = useState({
    displayName: user.displayName || '',
    gamerTag: user.gamerTag || '',
    city: user.city || '',
    bio: user.bio || '',
    inGameName: v.inGameName || '',
    rankTier: v.rankTier || '',
    rankDivision: v.rankDivision || 1,
    mainRole: v.mainRole || '',
    server: v.server || '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (patch) => setF((x) => ({ ...x, ...patch }));

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const saved = await api('/auth/me', {
        method: 'PATCH',
        body: {
          displayName: f.displayName, gamerTag: f.gamerTag, city: f.city, bio: f.bio,
          games: { valorant: { inGameName: f.inGameName, rankTier: f.rankTier || null, rankDivision: f.rankDivision, mainRole: f.mainRole || null, server: f.server || null } },
        },
      });
      onSaved(saved);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="edit-form" onSubmit={save}>
      <h2 className="panel-title">Edit profile</h2>
      <div className="form-grid">
        <label className="field"><span className="label">Name</span><input className="input" value={f.displayName} onChange={(e) => set({ displayName: e.target.value })} maxLength={100} required /></label>
        <label className="field"><span className="label">Gamer tag</span><input className="input" value={f.gamerTag} onChange={(e) => set({ gamerTag: e.target.value })} maxLength={32} required /></label>
        <label className="field"><span className="label">City</span><input className="input" value={f.city} onChange={(e) => set({ city: e.target.value })} maxLength={60} placeholder="Dhaka" /></label>
        <label className="field"><span className="label">Riot ID</span><input className="input" value={f.inGameName} onChange={(e) => set({ inGameName: e.target.value })} maxLength={40} placeholder="name#TAG" /></label>
        <label className="field span-2"><span className="label">Bio <span className="muted">({f.bio.length}/200)</span></span><textarea className="input" rows={2} value={f.bio} onChange={(e) => set({ bio: e.target.value })} maxLength={200} placeholder="How you play and what you're looking for" /></label>
      </div>

      <h3 className="form-sub"><img src={GAMES.valorant.logo} alt="" /> Valorant</h3>
      <div className="form-grid form-grid-4">
        <label className="field"><span className="label">Rank</span>
          <select className="input" value={f.rankTier} onChange={(e) => set({ rankTier: e.target.value })}>
            <option value="">Not set</option>
            {TIERS.map((t) => <option key={t.name} value={t.name}>{t.name}</option>)}
          </select>
        </label>
        <label className="field"><span className="label">Division</span>
          <select className="input" value={f.rankDivision} onChange={(e) => set({ rankDivision: Number(e.target.value) })} disabled={!f.rankTier || f.rankTier === 'Radiant'}>
            {[1, 2, 3].map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label className="field"><span className="label">Main role</span>
          <select className="input" value={f.mainRole} onChange={(e) => set({ mainRole: e.target.value })}>
            <option value="">Not set</option>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label className="field"><span className="label">Server</span>
          <select className="input" value={f.server} onChange={(e) => set({ server: e.target.value })}>
            <option value="">Not set</option>
            {SERVERS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
      </div>

      <ErrorNote>{error}</ErrorNote>
      <div className="row-gap form-actions">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

function Interaction({ item, isMe, ownerTag }) {
  const navigate = useNavigate();
  const game = GAMES[item.game];
  let what;
  if (isMe) what = item.viewerRole === 'posted' ? 'Accepted your post' : 'You accepted their post';
  else what = item.viewerRole === 'posted' ? `Accepted ${ownerTag}’s post` : `${ownerTag} accepted their post`;

  return (
    <li className="interaction">
      <Link to={`/profile/${item.partner.id}`} className="ia-partner">
        <Avatar user={item.partner} size={44} />
        <span>
          <span className="ia-tag">{item.partner.gamerTag}</span>
          <span className="muted small">{what}</span>
        </span>
      </Link>
      <div className="ia-post">
        <img src={game.logo} alt={game.name} className="ia-game" />
        <RankChip tier={item.rankTier} label={item.rank} size="sm" />
        <span className="muted small">{item.role}, {item.server}</span>
        {item.note && <span className="ia-note">“{item.note}”</span>}
      </div>
      <time className="muted small ia-time" dateTime={item.matchedAt}>{timeAgo(item.matchedAt)}</time>
      {item.canOpenChat
        ? <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(`/chats/${item.id}`)}>Open chat</button>
        : <span />}
    </li>
  );
}

export default function Profile() {
  const { id } = useParams();
  const { user: me, setUser } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await api(`/users/${id}`));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [id]);
  useEffect(() => { setData(null); setEditing(false); load(); }, [load]);

  // A new duo appears in the history straight away.
  useSocketEvent('match:created', useCallback(() => { if (Number(id) === me.id) load(); }, [id, me.id, load]));

  if (error) return <main className="container page"><ErrorNote>{error}</ErrorNote><Link to="/duo">Back to Duo finder</Link></main>;
  if (!data) return <main className="container page"><Spinner /></main>;

  const { user, isMe, interactions, stats } = data;
  const val = user.games?.valorant || {};
  const subtitle = [user.displayName !== user.gamerTag && user.displayName, user.city].filter(Boolean).join(', ');

  return (
    <main className="container page profile">
      <div className="profile-banner" />
      <div className="profile-head">
        <Avatar user={user} size={104} radius={24} />
        <div className="profile-id">
          <h1 className="page-title">{user.gamerTag}</h1>
          <p className="muted">{subtitle || 'SpawnPoint player'}</p>
        </div>
        {isMe && !editing && <button type="button" className="btn btn-ghost" onClick={() => setEditing(true)}>Edit profile</button>}
      </div>

      {editing ? (
        <EditProfile user={user} onCancel={() => setEditing(false)} onSaved={(u) => { setUser(u); setEditing(false); load(); }} />
      ) : (
        <>
          {user.bio && <p className="profile-bio">{user.bio}</p>}
          <div className="facts-row">
            <div className="fact">
              <span className="muted small">Valorant rank</span>
              {val.rankTier
                ? <span className="fact-rank"><img src={tierIcon(val.rankTier)} alt="" />{val.rank}</span>
                : <strong className="muted">Not set</strong>}
            </div>
            <div className="fact"><span className="muted small">Riot ID</span><strong>{val.inGameName || <span className="muted">Not set</span>}</strong></div>
            <div className="fact"><span className="muted small">Main role</span><strong>{val.mainRole || <span className="muted">Not set</span>}</strong></div>
            <div className="fact"><span className="muted small">Server</span><strong>{val.server || <span className="muted">Not set</span>}</strong></div>
          </div>
          {isMe && !val.rankTier && (
            <p className="muted small hint">Add your Valorant rank, role and server so your duo posts start filled in. <button type="button" className="link-btn" onClick={() => setEditing(true)}>Edit profile</button></p>
          )}
        </>
      )}

      <div className="stat-row">
        <div className="stat"><span className="muted small">Duos</span><strong>{stats.duos}</strong></div>
        <div className="stat"><span className="muted small">Live posts</span><strong>{stats.livePosts}</strong></div>
        <div className="stat"><span className="muted small">Member since</span><strong>{monthYear(user.memberSince)}</strong></div>
      </div>

      <section aria-labelledby="ia-title" className="section">
        <h2 id="ia-title" className="section-title">Duo interactions</h2>
        {interactions.length === 0 ? (
          <div className="empty">
            <p>{isMe ? 'No duos yet.' : `${user.gamerTag} hasn’t teamed up with anyone yet.`}</p>
            {isMe && <Link to="/duo" className="btn btn-primary btn-sm">Find a duo</Link>}
          </div>
        ) : (
          <ul className="interaction-list">
            {interactions.map((it) => <Interaction key={it.id} item={it} isMe={isMe} ownerTag={user.gamerTag} />)}
          </ul>
        )}
      </section>
    </main>
  );
}
