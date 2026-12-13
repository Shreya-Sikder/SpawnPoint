import { Link, useLocation } from 'react-router-dom';
import { useChats } from '../lib/chats.jsx';
import { Avatar } from './ui.jsx';
import ChatThread from './ChatThread.jsx';

/** A small chat box at the bottom right. Opens for both players when a duo post is accepted. */
function ChatBox({ win }) {
  const { closeWindow, toggleWindow, chats } = useChats();
  const { match, minimized } = win;
  const partner = match.partner;
  const unread = chats.find((c) => c.id === match.id)?.unread || 0;

  return (
    <section className={`chat-window${minimized ? ' is-min' : ''}`} aria-label={`Chat with ${partner.gamerTag}`}>
      <header className="chat-head">
        <button type="button" className="chat-head-main" onClick={() => toggleWindow(match.id)} aria-expanded={!minimized}>
          <Avatar user={partner} size={30} radius={9} />
          <span className="chat-head-text">
            <span className="chat-name">{partner.gamerTag}</span>
            <span className="chat-sub">{match.rank}, {match.role}, {match.server}</span>
          </span>
          {minimized && unread > 0 && <span className="badge" aria-label={`${unread} unread`}>{unread}</span>}
        </button>
        <Link to={`/chats/${match.id}`} className="icon-btn" aria-label="Open in Chats" title="Open in Chats">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-8 8M10 6H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5" /></svg>
        </Link>
        <button type="button" className="icon-btn" onClick={() => closeWindow(match.id)} aria-label="Close chat">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>
      {!minimized && <ChatThread matchId={match.id} partnerTag={partner.gamerTag} />}
    </section>
  );
}

export default function ChatDock() {
  const { windows, toasts } = useChats();
  const { pathname } = useLocation();
  const onChatsPage = pathname.startsWith('/chats');
  return (
    <>
      {!onChatsPage && <div className="chat-dock">{windows.map((w) => <ChatBox key={w.match.id} win={w} />)}</div>}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => <div key={t.id} className="toast">{t.text}</div>)}
      </div>
    </>
  );
}
