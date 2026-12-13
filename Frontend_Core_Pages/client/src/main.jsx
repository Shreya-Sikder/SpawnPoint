import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from './lib/auth.jsx';
import { SocketProvider } from './lib/realtime.jsx';
import { ChatProvider } from './lib/chats.jsx';
import App from './App.jsx';
import './styles.css';

// The server tells us which sign-in options are on (Google client ID, demo login).
function Root() {
  const [options, setOptions] = useState(null);
  useEffect(() => {
    fetch('/api/auth/options')
      .then((r) => r.json())
      .then(setOptions)
      .catch(() => setOptions({ googleClientId: null, devLogin: false, offline: true }));
  }, []);

  if (!options) return null;
  if (options.offline) return <p className="offline">Can’t reach the SpawnPoint server. Start it with <code>npm run dev</code> in the server folder.</p>;

  const app = (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <ChatProvider>
            <App options={options} />
          </ChatProvider>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
  return options.googleClientId ? <GoogleOAuthProvider clientId={options.googleClientId}>{app}</GoogleOAuthProvider> : app;
}

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><Root /></React.StrictMode>);
