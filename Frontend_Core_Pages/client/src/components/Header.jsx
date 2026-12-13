import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';
import { useChats } from '../lib/chats.jsx';
import { Avatar } from './ui.jsx';

export default function Header() {
  const { user, signOut } = useAuth();
  const chats = useChats();
  const unread = chats?.unreadTotal || 0;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const onAuthPage = pathname === '/login' || pathname === '/signup';

  return (
    <header className="site-header">
      <div className="container header-row">
        <Link to="/" aria-label="SpawnPoint home" className="brand"><img src="/assets/logo.png" alt="SpawnPoint" /></Link>
        {user && (
          <nav aria-label="Main" className="main-nav">
            <NavLink to="/duo">Duo finder</NavLink>
            <NavLink to="/chats" className={({ isActive }) => `nav-chats${isActive ? ' active' : ''}`}>
              Chats
              {unread > 0 && <span className="badge" aria-label={`${unread} unread messages`}>{unread > 99 ? '99+' : unread}</span>}
            </NavLink>
            <NavLink to={`/profile/${user.id}`}>My profile</NavLink>
          </nav>
        )}
        {user && (
          <div className="header-user">
            <Link to={`/profile/${user.id}`} className="header-me">
              <Avatar user={user} size={32} radius={16} />
              <span>{user.gamerTag}</span>
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => { signOut(); navigate('/'); }}>Sign out</button>
          </div>
        )}
        {!user && !onAuthPage && (
          <div className="header-user">
            <Link to="/login" className="btn btn-primary btn-sm">Log in</Link>
          </div>
        )}
      </div>
    </header>
  );
}
