import { useCallback, useEffect, useRef, useState } from 'react';
import { api, clockTime } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useChats } from '../lib/chats.jsx';
import { useSocketEvent } from '../lib/realtime.jsx';
import { ErrorNote, Spinner } from './ui.jsx';

function dayLabel(value) {
  const d = new Date(value);
  const today = new Date();
  const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Messages + input for one chat. Used inside the small chat boxes and on the Chats page.
 * Loads the saved history from the database, then adds new messages live.
 */
export default function ChatThread({ matchId, partnerTag, autoFocus = false }) {
  const { user } = useAuth();
  const { sendMessage, sendTyping, markRead } = useChats();
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);
  const lastTyping = useRef(0);
  const typingTimer = useRef(null);

  useEffect(() => {
    let alive = true;
    setMessages(null);
    setError('');
    api(`/chats/${matchId}`)
      .then((d) => { if (alive) { setMessages(d.messages); markRead(matchId); } })
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [matchId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, typing]);

  useSocketEvent('chat:message', useCallback((msg) => {
    if (msg.matchId !== matchId) return;
    setTyping(false);
    setMessages((list) => (!list || list.some((m) => m.id === msg.id) ? list : [...list, msg]));
    if (msg.senderId !== user.id && document.visibilityState === 'visible') markRead(matchId);
  }, [matchId, user.id, markRead]));

  useSocketEvent('chat:typing', useCallback(({ matchId: id }) => {
    if (id !== matchId) return;
    setTyping(true);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setTyping(false), 2500);
  }, [matchId]));

  async function submit(e) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    const res = await sendMessage(matchId, body);
    setSending(false);
    if (res?.error) { setError(res.error); return; }
    setError('');
    setDraft('');
  }

  function onChange(e) {
    setDraft(e.target.value);
    if (Date.now() - lastTyping.current > 1500) { lastTyping.current = Date.now(); sendTyping(matchId); }
  }

  let lastDay = null;
  return (
    <div className="thread">
      <div className="thread-list" ref={listRef} aria-live="polite">
        {messages === null && !error && <Spinner />}
        {messages?.length === 0 && <p className="thread-empty">No messages yet.</p>}
        {messages?.map((m) => {
          const day = dayLabel(m.createdAt);
          const showDay = day !== lastDay;
          lastDay = day;
          const mine = m.senderId === user.id;
          return (
            <div key={m.id} className="thread-item">
              {showDay && <div className="day-sep"><span>{day}</span></div>}
              <div className={`msg${mine ? ' msg-me' : ''}`}>
                <span className="msg-bubble">{m.body}</span>
                <span className="msg-time">{clockTime(m.createdAt)}</span>
              </div>
            </div>
          );
        })}
        {typing && <p className="chat-typing">{partnerTag} is typing…</p>}
      </div>
      <ErrorNote>{error}</ErrorNote>
      <form className="chat-form" onSubmit={submit}>
        <input value={draft} onChange={onChange} maxLength={500} placeholder={`Message ${partnerTag}`} aria-label="Message" autoFocus={autoFocus} />
        <button type="submit" className="btn btn-primary btn-icon" disabled={!draft.trim() || sending} aria-label="Send">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" /></svg>
        </button>
      </form>
    </div>
  );
}
