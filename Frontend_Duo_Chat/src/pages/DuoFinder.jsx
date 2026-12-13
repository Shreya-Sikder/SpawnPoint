import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, timeAgo } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useChats } from '../lib/chats.jsx';
import { useSocketEvent } from '../lib/realtime.jsx';
import { GAMES, NOTE_MAX, ROLES, SERVERS, TIERS, tierColor, tierIcon, tierIndex } from '../lib/ranks.js';
import { Avatar, ErrorNote, RankChip, Spinner } from '../components/ui.jsx';

const EMPTY_FORM = { rankTier: 'Diamond', rankDivision: 2, role: 'Initiator', server: 'Mumbai', hasMic: true, note: '' };

/** Starts the post form from the player's saved Valorant details, if they filled them in on their profile. */
function formFromProfile(user) {
  const v = user?.games?.valorant || {};
  return {
    ...EMPTY_FORM,
    rankTier: v.rankTier || EMPTY_FORM.rankTier,
    rankDivision: v.rankTier === 'Radiant' ? null : v.rankDivision || EMPTY_FORM.rankDivision,
    role: v.mainRole || EMPTY_FORM.role,
    server: v.server || EMPTY_FORM.server,
  };
}

function GamePicker({ games, value, onChange }) {
  return (
    <div className="game-picker" role="radiogroup" aria-label="Game">
      {games.map((g) => {
        const meta = GAMES[g.id];
        const selected = g.id === value;
        return (
          <button
            key={g.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={!g.isActive}
            className={`game-tile${selected ? ' is-selected' : ''}`}
            style={selected ? { borderColor: meta.color, background: `${meta.color}14` } : undefined}
            onClick={() => onChange(g.id)}
          >
            <img src={meta.logo} alt={g.name} style={{ height: meta.logoHeight }} />
            {!g.isActive && <span className="soon">Soon</span>}
          </button>
        );
      })}
    </div>
  );
}

function PostForm({ game, onPosted }) {
  const { user } = useAuth();
  const [form, setForm] = useState(() => formFromProfile(user));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const post = await api('/duo/posts', { method: 'POST', body: { game, ...form } });
      onPosted(post);
      setForm(formFromProfile(user));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2 className="panel-title">Post</h2>

      <fieldset className="field">
        <legend>Your rank</legend>
        <div className="tier-grid">
          {TIERS.map((t) => {
            const on = form.rankTier === t.name;
            return (
              <button
                key={t.name}
                type="button"
                aria-pressed={on}
                className={`tier-btn${on ? ' is-on' : ''}`}
                style={on ? { color: t.color, borderColor: t.color, background: `${t.color}22` } : undefined}
                onClick={() => set({ rankTier: t.name })}
              >
                <img src={tierIcon(t.name)} alt="" />
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
        {form.rankTier !== 'Radiant' && (
          <div className="seg seg-3" role="group" aria-label="Division">
            {[1, 2, 3].map((d) => (
              <button key={d} type="button" aria-pressed={form.rankDivision === d} className={`opt${form.rankDivision === d ? ' is-on' : ''}`} onClick={() => set({ rankDivision: d })}>{d}</button>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className="field">
        <legend>Role</legend>
        <div className="chips">
          {ROLES.map((r) => (
            <button key={r} type="button" aria-pressed={form.role === r} className={`opt${form.role === r ? ' is-on' : ''}`} onClick={() => set({ role: r })}>{r}</button>
          ))}
        </div>
      </fieldset>

      <div className="field-row">
        <fieldset className="field grow">
          <legend>Server</legend>
          <div className="seg seg-2">
            {SERVERS.map((s) => (
              <button key={s} type="button" aria-pressed={form.server === s} className={`opt${form.server === s ? ' is-on' : ''}`} onClick={() => set({ server: s })}>{s}</button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Mic</legend>
          <button type="button" aria-pressed={form.hasMic} className={`opt opt-wide${form.hasMic ? ' is-on' : ''}`} onClick={() => set({ hasMic: !form.hasMic })}>{form.hasMic ? 'On' : 'Off'}</button>
        </fieldset>
      </div>

      <label className="field">
        <span className="label">Note <span className="muted">({form.note.length}/{NOTE_MAX})</span></span>
        <input className="input" value={form.note} maxLength={NOTE_MAX} onChange={(e) => set({ note: e.target.value })} placeholder="Need a Controller, chill comp" />
      </label>

      <ErrorNote>{error}</ErrorNote>
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Posting…' : 'Find a duo'}</button>
    </form>
  );
}

function LivePost({ post, onRemoved }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function remove() {
    setBusy(true);
    try {
      await api(`/duo/posts/${post.id}`, { method: 'DELETE' });
      onRemoved();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <div className="panel">
      <div className="live-head"><span className="live-dot" aria-hidden="true" /><h2 className="panel-title">Your post is live</h2></div>
      <div className="live-card">
        <div className="live-meta">
          <RankChip tier={post.rankTier} label={post.rank} />
          <span className="muted">{post.role}, {post.server}, {post.hasMic ? 'mic' : 'no mic'}</span>
        </div>
        <p>{post.note || <span className="muted">No note</span>}</p>
      </div>
      <p className="muted small">Waiting for someone to accept. A chat opens here as soon as they do.</p>
      <ErrorNote>{error}</ErrorNote>
      <button type="button" className="btn btn-ghost btn-block" onClick={remove} disabled={busy}>{busy ? 'Removing…' : 'Remove post'}</button>
    </div>
  );
}

function PostRow({ post, onAccept, busy }) {
  return (
    <li className="post-row">
      <Link to={`/profile/${post.user.id}`} className="post-avatar"><Avatar user={post.user} size={44} /></Link>
      <div className="post-main">
        <div className="post-line">
          <Link to={`/profile/${post.user.id}`} className="post-tag">{post.user.gamerTag}</Link>
          <RankChip tier={post.rankTier} label={post.rank} size="sm" />
          <span className="muted small">{post.role}, {post.server}, {post.hasMic ? 'mic' : 'no mic'}</span>
        </div>
        {post.note && <p className="post-note">{post.note}</p>}
      </div>
      <span className="muted small post-time">{timeAgo(post.createdAt)}</span>
      <button type="button" className="btn btn-primary" onClick={() => onAccept(post)} disabled={busy}>{busy ? 'Accepting…' : 'Accept'}</button>
    </li>
  );
}

export default function DuoFinder() {
  const { user } = useAuth();
  const { openWindow, toast } = useChats();
  const [games, setGames] = useState([]);
  const [game, setGame] = useState('valorant');
  const [posts, setPosts] = useState([]);
  const [myPost, setMyPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [nearOnly, setNearOnly] = useState(false);
  const [accepting, setAccepting] = useState(null);
  const [, setTick] = useState(0);

  useEffect(() => { api('/duo/games').then(setGames).catch(() => {}); }, []);
  useEffect(() => { const t = setInterval(() => setTick((n) => n + 1), 30000); return () => clearInterval(t); }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, mine] = await Promise.all([api(`/duo/posts?game=${game}`), api(`/duo/posts/mine?game=${game}`)]);
      setPosts(list);
      setMyPost(mine);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [game]);
  useEffect(() => { load(); }, [load]);

  // Live updates: new posts appear at the top; accepted, removed or expired posts disappear.
  useSocketEvent('post:new', useCallback((p) => {
    if (p.game !== game) return;
    if (p.user.id === user.id) setMyPost(p);
    setPosts((list) => (list.some((x) => x.id === p.id) ? list : [p, ...list]));
  }, [game, user.id]));
  useSocketEvent('post:removed', useCallback(({ id }) => {
    setPosts((list) => list.filter((x) => x.id !== id));
    setMyPost((mp) => (mp?.id === id ? null : mp));
  }, []));

  async function accept(post) {
    setAccepting(post.id);
    try {
      const match = await api(`/duo/posts/${post.id}/accept`, { method: 'POST' });
      setPosts((list) => list.filter((x) => x.id !== post.id));
      await openWindow(match.id);
    } catch (err) {
      if (err.status === 409 || err.status === 404) setPosts((list) => list.filter((x) => x.id !== post.id));
      toast(err.message);
    } finally {
      setAccepting(null);
    }
  }

  const myTier = myPost?.rankTier || user.games?.valorant?.rankTier || EMPTY_FORM.rankTier;
  const feed = useMemo(() => posts
    .filter((p) => p.user.id !== user.id)
    .filter((p) => !nearOnly || Math.abs(tierIndex(p.rankTier) - tierIndex(myTier)) <= 1), [posts, user.id, nearOnly, myTier]);

  return (
    <main className="container page">
      <h1 className="page-title">Duo finder</h1>
      <p className="muted">Post your rank. Someone accepts. You chat and queue.</p>

      {games.length > 0 && <GamePicker games={games} value={game} onChange={setGame} />}

      <div className="duo-layout">
        <aside className="duo-side">
          {myPost
            ? <LivePost post={myPost} onRemoved={() => { setMyPost(null); setPosts((l) => l.filter((x) => x.id !== myPost.id)); }} />
            : <PostForm game={game} onPosted={setMyPost} />}
        </aside>

        <section className="duo-feed" aria-labelledby="feed-title">
          <div className="feed-head">
            <h2 id="feed-title" className="panel-title">Looking for a duo <span className="muted">{feed.length}</span></h2>
            <label className="check">
              <input type="checkbox" checked={nearOnly} onChange={(e) => setNearOnly(e.target.checked)} />
              Near my rank
              <span className="near-rank" style={{ color: tierColor(myTier) }}><img src={tierIcon(myTier)} alt="" />{myTier}</span>
            </label>
          </div>

          <ErrorNote>{error}</ErrorNote>
          {loading ? <Spinner /> : feed.length === 0 ? (
            <div className="empty">
              <p>{nearOnly ? 'No one near your rank is looking right now.' : 'No one is looking for a duo right now.'}</p>
              <p className="muted small">{myPost ? 'Your post is live, so others can find you.' : 'Post your rank and others will see it here.'}</p>
              {nearOnly && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNearOnly(false)}>Show all ranks</button>}
            </div>
          ) : (
            <ul className="post-list">
              {feed.map((p) => <PostRow key={p.id} post={p} onAccept={accept} busy={accepting === p.id} />)}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
