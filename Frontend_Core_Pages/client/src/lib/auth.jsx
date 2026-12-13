import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setTok] = useState(getToken());
  const [loading, setLoading] = useState(!!getToken());

  // On page load, turn a saved token back into a user (or drop it if it expired).
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    api('/auth/me')
      .then(setUser)
      .catch(() => { setToken(null); setTok(null); })
      .finally(() => setLoading(false));
  }, [token]);

  const signIn = useCallback(({ token: t, user: u }) => {
    setToken(t);
    setTok(t);
    setUser(u);
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    setTok(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, signIn, signOut, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
