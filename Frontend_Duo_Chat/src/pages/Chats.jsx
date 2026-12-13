import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { timeAgo } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useChats } from '../lib/chats.jsx';
import { Avatar, RankChip } from '../components/ui.jsx';
import ChatThread from '../components/ChatThread.jsx';

function origin(chat) {
  return chat.viewerRole === 'posted'
    ? `Accepted your Valorant post, ${timeAgo(chat.matchedAt)}`
    : `You accepted their Valorant post, ${timeAgo(chat.matchedAt)}`;
}

/** Chat history: every accepted duo, newest activity first. Chats can't be started any other way. */
export default function Chats() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { chats, refreshChats, setActiveChatId, closeWindow } = useChats();
  const selectedId = id ? Number(id) : null;
  const selected = chats.find((c) => c.id === selectedId) || null;

  useEffect(() => { refreshChats(); }, [refreshChats]);

  // Tell the chat state the Chats page is open, so new duos don't also pop up a small box.
  useEffect(() => {
    setActiveChatId(selectedId ?? -1);
    if (selectedId) closeWindow(selectedId);
    return () => setActiveChatId(null);
  }, [selectedId, setActiveChatId, closeWindow]);

  // On a wide screen, open the most recent chat when none is chosen.
  useEffect(() => {
    if (!selectedId && chats.length && window.matchMedia('(min-width: 761px)').matches) navigate(`/chats/${chats[0].id}`, { replace: true });
  }, [selectedId, chats, navigate]);

  return (
    <main className="container page">
      <h1 className="page-title">Chats</h1>
      <p className="muted">A chat opens when one of your duo requests is accepted, or when you accept someone else's.</p>

      {chats.length === 0 ? (
        <div className="empty chats-empty">
          <p>No chats yet.</p>
          <p className="muted small">Post your rank or accept someone's post on the Duo finder to start one.</p>
          <Link to="/duo" className="btn btn-primary btn-sm">Go to Duo finder</Link>
        </div>
      ) : (
        <div className={`chat-shell${selected ? ' has-selection' : ''}`}>
          <nav className="convo-list" aria-label="Conversations">
            {chats.map((c) => {
              const last = c.lastMessage;
              const preview = last ? `${last.senderId === user.id ? 'You: ' : ''}${last.body}` : 'No messages yet';
              return (
                <Link key={c.id} to={`/chats/${c.id}`} className={`convo${c.id === selectedId ? ' is-active' : ''}`} aria-current={c.id === selectedId ? 'page' : undefined}>
                  <Avatar user={c.partner} size={44} />
                  <span className="convo-body">
                    <span className="convo-top">
                      <span className="convo-name">{c.partner.gamerTag}</span>
                      <img src={`/assets/ranks/${c.rankTier.toLowerCase()}.png`} alt={c.rank} className="convo-rank" />
                      <span className="convo-time">{timeAgo(last?.createdAt || c.matchedAt)}</span>
                    </span>
                    <span className="convo-bottom">
                      <span className={`convo-preview${c.unread ? ' is-unread' : ''}`}>{preview}</span>
                      {c.unread > 0 && <span className="badge" aria-label={`${c.unread} unread`}>{c.unread}</span>}
                    </span>
                  </span>
                </Link>
              );
            })}
          </nav>

          <section className="convo-view" aria-label="Conversation">
            {selected ? (
              <>
                <header className="convo-head">
                  <Link to="/chats" className="icon-btn convo-back" aria-label="Back to all chats">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                  </Link>
                  <Avatar user={selected.partner} size={40} />
                  <div className="convo-head-text">
                    <div className="row-gap">
                      <Link to={`/profile/${selected.partner.id}`} className="convo-name convo-name-link">{selected.partner.gamerTag}</Link>
                      <RankChip tier={selected.rankTier} label={selected.rank} size="sm" />
                    </div>
                    <div className="muted small">{origin(selected)}</div>
                  </div>
                  <Link to={`/profile/${selected.partner.id}`} className="btn btn-ghost btn-sm">View profile</Link>
                </header>
                <ChatThread key={selected.id} matchId={selected.id} partnerTag={selected.partner.gamerTag} autoFocus />
              </>
            ) : (
              <p className="thread-empty">Pick a chat on the left.</p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
