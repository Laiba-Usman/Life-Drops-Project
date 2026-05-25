import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { FiSun, FiMoon, FiBell, FiMenu, FiX, FiUser, FiLogOut, FiSettings, FiShield } from 'react-icons/fi';
import { FaHeartbeat } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef();

  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setDropOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); setDropOpen(false); };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <FaHeartbeat className="logo-icon" />
          Life Drops
        </Link>

        <div className={`navbar-links ${menuOpen ? 'show-mobile' : ''}`} style={menuOpen ? { display:'flex',position:'fixed',top:'var(--nav-height)',left:0,right:0,background:'var(--bg-secondary)',flexDirection:'column',padding:'16px',borderBottom:'1px solid var(--border)',zIndex:99 } : {}}>
          <NavLink to="/donors" onClick={() => setMenuOpen(false)}>Find Donors</NavLink>
          <NavLink to="/requests" onClick={() => setMenuOpen(false)}>Blood Requests</NavLink>
          <NavLink to="/inventory" onClick={() => setMenuOpen(false)}>Blood Bank</NavLink>
          {user && <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>}
          {isAdmin && <NavLink to="/admin/users" onClick={() => setMenuOpen(false)}>Admin</NavLink>}
        </div>

        <div className="navbar-right">
          <button className="theme-toggle" onClick={toggle} title="Toggle theme">
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>

          {user ? (
            <>
              <Link to="/notifications" className="theme-toggle notif-btn" title="Notifications">
                <FiBell />
              </Link>
              <div className="dropdown" ref={dropRef}>
                <button className="user-menu" onClick={() => setDropOpen(!dropOpen)}>
                  <div className="user-avatar">{user.name?.[0]?.toUpperCase()}</div>
                  <span>{user.name?.split(' ')[0]}</span>
                </button>
                {dropOpen && (
                  <div className="dropdown-menu">
                    <div style={{ padding: '8px 12px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {user.email}<br /><span className="badge badge-blood" style={{ marginTop: 4 }}>{user.role}</span>
                    </div>
                    <div className="dropdown-divider" />
                    <Link to="/profile" className="dropdown-item" onClick={() => setDropOpen(false)}><FiUser /> Profile</Link>
                    {isAdmin && <Link to="/admin/users" className="dropdown-item" onClick={() => setDropOpen(false)}><FiShield /> Admin Panel</Link>}
                    <div className="dropdown-divider" />
                    <button className="dropdown-item" onClick={handleLogout} style={{ color: 'var(--danger)' }}><FiLogOut /> Logout</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
          <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>
    </nav>
  );
}
