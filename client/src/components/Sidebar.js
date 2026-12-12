import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = {
  learner: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/trainers', icon: '🔍', label: 'Find Trainers' },
    { to: '/my-queries', icon: '❓', label: 'My Queries' },
    { to: '/library', icon: '📚', label: 'Study Library' },
    { to: '/profile', icon: '👤', label: 'My Profile' },
    { to: '/suggestions', icon: '💬', label: 'Suggestion Box' },
  ],
  trainer: [
    { to: '/dashboard', icon: '🏠', label: 'Dashboard' },
    { to: '/requests', icon: '🤝', label: 'Requests' },
    { to: '/my-queries', icon: '❓', label: 'Queries' },
    { to: '/my-materials', icon: '📖', label: 'My Materials' },
    { to: '/upload-material', icon: '⬆️', label: 'Upload Material' },
    { to: '/profile', icon: '👤', label: 'My Profile' },
    { to: '/suggestions', icon: '💬', label: 'Suggestion Box' },
  ],
  admin: [
    { to: '/admin', icon: '⚙️', label: 'Admin Panel' },
    { to: '/admin/users', icon: '👥', label: 'Users' },
    { to: '/admin/queries', icon: '❓', label: 'All Queries' },
    { to: '/admin/materials', icon: '📚', label: 'All Materials' },
    { to: '/admin/suggestions', icon: '💬', label: 'Suggestions' },
  ],
};

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = NAV[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Overlay on mobile */}
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={onClose} />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-logo">
          <div className="logo-icon">E</div>
          <div>
            <div className="logo-name">E-Study Zone</div>
            <div className="logo-tag">Knowledge Hub</div>
          </div>
        </div>

        {/* User chip */}
        {user && (
          <div className="sidebar-user">
            <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
            <div className="user-info">
              <div className="user-name">{user.name}</div>
              <div className="user-id mono">{user.uniqueId}</div>
            </div>
            <span className={`badge badge-${user.role === 'admin' ? 'danger' : user.role === 'trainer' ? 'cyan' : 'primary'}`}>
              {user.role}
            </span>
          </div>
        )}

        <div className="divider" />

        {/* Nav links */}
        <nav className="sidebar-nav">
          {links.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
            >
              <span className="nav-icon">{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="btn btn-secondary btn-full" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </aside>

      <style>{`
        .sidebar {
          position: fixed;
          top: 0; left: 0;
          width: var(--sidebar-w, 260px);
          height: 100vh;
          background: var(--bg-card);
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          z-index: 100;
          overflow-y: auto;
          transition: transform 0.3s ease;
        }
        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1.25rem 1rem;
          border-bottom: 1px solid var(--border);
        }
        .logo-icon {
          width: 40px; height: 40px;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          border-radius: 10px;
          display: flex; align-items: center; justify-content: center;
          font-size: 1.2rem; font-weight: 800; color: #fff;
          flex-shrink: 0;
        }
        .logo-name { font-size: 1rem; font-weight: 700; }
        .logo-tag { font-size: 0.7rem; color: var(--text-dim); }
        .sidebar-user {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          padding: 0.75rem 1rem;
        }
        .user-avatar {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 0.9rem; flex-shrink: 0;
        }
        .user-name { font-size: 0.85rem; font-weight: 600; }
        .user-id { font-size: 0.7rem; color: var(--text-dim); }
        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.15rem;
          padding: 0.5rem;
        }
        .nav-link {
          display: flex;
          align-items: center;
          gap: 0.65rem;
          padding: 0.65rem 0.85rem;
          border-radius: var(--radius-sm);
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--text-muted);
          text-decoration: none;
          transition: all 0.15s;
        }
        .nav-link:hover { background: rgba(255,255,255,0.06); color: var(--text); }
        .nav-link-active { background: rgba(79,70,229,0.15); color: var(--primary-light); font-weight: 600; }
        .nav-icon { font-size: 1rem; width: 20px; text-align: center; }
        .sidebar-footer { padding: 1rem; border-top: 1px solid var(--border); }

        /* Mobile */
        @media (max-width: 768px) {
          .sidebar { transform: translateX(-100%); width: 260px; }
          .sidebar-open { transform: translateX(0); box-shadow: 4px 0 20px rgba(0,0,0,0.5); }
          .sidebar-overlay {
            position: fixed; inset: 0;
            background: rgba(0,0,0,0.5);
            z-index: 99;
          }
        }
      `}</style>
    </>
  );
}
