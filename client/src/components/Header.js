import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Header({ onMenuToggle }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <button className="menu-btn" onClick={onMenuToggle} aria-label="Toggle menu">
        ☰
      </button>
      <div className="topbar-title">
        <span className="topbar-greeting">
          👋 Welcome back, <strong>{user?.name?.split(' ')[0]}</strong>
        </span>
      </div>
      <div className="topbar-right">
        <div className="topbar-uid mono">
          <span style={{ color: 'var(--text-dim)', fontSize: '0.75rem' }}>ID: </span>
          {user?.uniqueId}
        </div>
        <div className="topbar-avatar">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
      <style>{`
        .topbar {
          position: fixed;
          top: 0;
          left: var(--sidebar-w, 260px);
          right: 0;
          height: var(--header-h, 64px);
          background: rgba(15,15,26,0.9);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          padding: 0 1.5rem;
          gap: 1rem;
          z-index: 90;
          transition: left 0.3s ease;
        }
        .menu-btn {
          display: none;
          background: none;
          border: none;
          color: var(--text);
          font-size: 1.4rem;
          cursor: pointer;
          padding: 0.3rem;
          line-height: 1;
        }
        .topbar-title { flex: 1; }
        .topbar-greeting { font-size: 0.9rem; color: var(--text-muted); }
        .topbar-greeting strong { color: var(--text); }
        .topbar-right { display: flex; align-items: center; gap: 1rem; }
        .topbar-uid {
          font-size: 0.78rem;
          color: var(--text-muted);
          background: rgba(255,255,255,0.05);
          padding: 0.3rem 0.7rem;
          border-radius: 100px;
          border: 1px solid var(--border);
        }
        .topbar-avatar {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          display: flex; align-items: center; justify-content: center;
          font-weight: 700; font-size: 0.9rem;
          cursor: pointer;
        }
        @media (max-width: 768px) {
          .topbar { left: 0; padding: 0 1rem; }
          .menu-btn { display: flex; }
          .topbar-uid { display: none; }
        }
        @media (max-width: 480px) {
          .topbar-greeting { font-size: 0.8rem; }
        }
      `}</style>
    </header>
  );
}
