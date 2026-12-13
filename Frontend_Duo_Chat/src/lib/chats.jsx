import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import { useAuth } from './auth.jsx';
import { useSocket } from './realtime.jsx';

const ChatContext = createContext(null);
const MAX_OPEN = 3;

/**
 * Chat state shared by the whole app:
 *  - chats: the Chats page list (every accepted duo, last message, unread count)
 *  - windows: small chat boxes at the bottom right that pop up when a duo is accepted
 * Chats only exist for accepted duo posts. There are no direct messages.
 */
export function ChatProvider({ children }) {
  const { user } = useAuth();
  const socket = useSocket();
  const [chats, setChats] = useState([]);
  const [unreadTotal, setUnreadTotal] = useState(0);
  const [windows, setWindows] = useState([]); // [{ match, minimized }]
  const [toasts, setToasts] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null); // chat open on the Chats page
  const windowsRef = useRef(windows);
  windowsRef.current = windows;
  const activeRef = useRef(activeChatId);
  activeRef.current = activeChatId;

  const toast = useCallback((text) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);

  const refreshChats = useCallback(async () => {
    if (!user) return;
    try {
      const data = await api('/chats');
      setChats(data.chats);
      setUnreadTotal(data.unreadTotal);
    } catch { /* keep the old list */ }
  }, [user]);

  const markRead = useCallback(async (matchId) => {
    setChats((list) => list.map((c) => (c.id === matchId ? { ...c, unread: 0 } : c)));
    setUnreadTotal((n) => Math.max(0, n - (chats.find((c) => c.id === matchId)?.unread || 0)));
    try { await api(`/chats/${matchId}/read`, { method: 'POST' }); } catch { /* not critical */ }
    refreshChats();
  }, [chats, refreshChats]);

  const openWindow = useCallback(async (matchId, { minimized = false } = {}) => {
    const existing = windowsRef.current.find((w) => w.match.id === matchId);
    if (existing) {
      setWindows((ws) => ws.map((w) => (w.match.id === matchId ? { ...w, minimized: false } : w)));
      return;
    }
    const { match } = await api(`/chats/${matchId}`);
    setWindows((ws) => (ws.some((w) => w.match.id === matchId) ? ws : [...ws, { match, minimized }].slice(-MAX_OPEN)));
  }, []);

  const closeWindow = useCallback((matchId) => setWindows((ws) => ws.filter((w) => w.match.id !== matchId)), []);
  const toggleWindow = useCallback((matchId) => setWindows((ws) => ws.map((w) => (w.match.id === matchId ? { ...w, minimized: !w.minimized } : w))), []);

  const sendMessage = useCallback((matchId, body) => new Promise((resolve) => {
    if (!socket) return resolve({ error: 'Not connected. Refresh the page.' });
    socket.emit('chat:send', { matchId, body }, resolve);
  }), [socket]);

  const sendTyping = useCallback((matchId) => socket?.emit('chat:typing', { matchId }), [socket]);

  useEffect(() => { if (user) refreshChats(); else { setChats([]); setUnreadTotal(0); setWindows([]); } }, [user, refreshChats]);

  useEffect(() => {
    if (!socket || !user) return undefined;
    const onMatch = (match) => {
      refreshChats();
      // Open a small chat box for both players, unless the Chats page is already showing chats.
      if (activeRef.current == null) openWindow(match.id).catch(() => {});
    };
    const onMessage = () => refreshChats();
    const onRead = () => refreshChats();
    socket.on('match:created', onMatch);
    socket.on('chat:message', onMessage);
    socket.on('chat:read', onRead);
    return () => {
      socket.off('match:created', onMatch);
      socket.off('chat:message', onMessage);
      socket.off('chat:read', onRead);
    };
  }, [socket, user, openWindow, refreshChats]);

  return (
    <ChatContext.Provider value={{
      chats, unreadTotal, refreshChats, markRead,
      windows, openWindow, closeWindow, toggleWindow,
      sendMessage, sendTyping, toasts, toast,
      activeChatId, setActiveChatId,
    }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export const useChats = () => useContext(ChatContext);
