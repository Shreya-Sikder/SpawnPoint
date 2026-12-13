import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './lib/auth.jsx';
import Header from './components/Header.jsx';
import ChatDock from './components/ChatDock.jsx';
import { Spinner } from './components/ui.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Signup from './pages/Signup.jsx';
import DuoFinder from './pages/DuoFinder.jsx';
import Profile from './pages/Profile.jsx';
import Chats from './pages/Chats.jsx';

function Private({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <main className="container page"><Spinner /></main>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}

export default function App({ options }) {
  const { user } = useAuth();
  return (
    <>
      <Header />
      <Routes>
        <Route path="/login" element={<Login options={options} />} />
        <Route path="/signup" element={<Signup options={options} />} />
        <Route path="/" element={<Home />} />
        <Route path="/duo" element={<Private><DuoFinder /></Private>} />
        <Route path="/chats" element={<Private><Chats /></Private>} />
        <Route path="/chats/:id" element={<Private><Chats /></Private>} />
        <Route path="/profile/:id" element={<Private><Profile /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {user && <ChatDock />}
    </>
  );
}
