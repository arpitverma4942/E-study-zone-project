import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [recentQueries, setRecentQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes] = await Promise.all([
          API.get('/api/queries/my'),
        ]);
        setRecentQueries(qRes.data.slice(0, 5));
        setStats({
          queries: qRes.data.length,
          resolved: qRes.data.filter(q => q.status === 'resolved').length,
          pending: qRes.data.filter(q => q.status === 'pending').length,
          connections: user?.connectedUsers?.length || 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const isLearner = user?.role === 'learner';
  const isTrainer = user?.role === 'trainer';

  return (
    <div className="page-container">
      {/* Hero greeting */}
      <div className="dash-hero">
        <div>
          <div className="dash-hi">
            {isLearner ? '🎓' : isTrainer ? '👨‍🏫' : '⚙️'} Hello, {user?.name}!
          </div>
          <h1 className="page-title">Your Dashboard</h1>
          <p className="page-subtitle">
            {isLearner && 'Track your learning journey and connect with expert trainers.'}
            {isTrainer && 'Manage your learners, queries, and study materials.'}
          </p>
        </div>
        <div className="dash-uid card card-sm mono" style={{ alignSelf: 'flex-start' }}>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Your Unique ID</div>
          <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary-light)' }}>{user?.uniqueId}</div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(79,70,229,0.15)', color: 'var(--primary-light)' }}>❓</div>
          <div>
            <div className="stat-value">{stats.queries || 0}</div>
            <div className="stat-label">Total Queries</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--success)' }}>✅</div>
          <div>
            <div className="stat-value">{stats.resolved || 0}</div>
            <div className="stat-label">Resolved</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--accent)' }}>⏳</div>
          <div>
            <div className="stat-value">{stats.pending || 0}</div>
            <div className="stat-label">Pending</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(6,182,212,0.15)', color: 'var(--secondary)' }}>🤝</div>
          <div>
            <div className="stat-value">{stats.connections || 0}</div>
            <div className="stat-label">Connections</div>
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Quick Actions */}
        <div className="card">
          <h2 className="section-title">⚡ Quick Actions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {isLearner && (
              <>
                <Link to="/trainers" className="btn btn-primary">🔍 Find Trainers</Link>
                <Link to="/my-queries" className="btn btn-secondary">❓ View My Queries</Link>
                <Link to="/library" className="btn btn-secondary">📚 Study Library</Link>
                <Link to="/suggestions" className="btn btn-secondary">💬 Send Suggestion</Link>
              </>
            )}
            {isTrainer && (
              <>
                <Link to="/requests" className="btn btn-primary">🤝 View Requests</Link>
                <Link to="/upload-material" className="btn btn-secondary">⬆️ Upload Material</Link>
                <Link to="/my-queries" className="btn btn-secondary">❓ Answer Queries</Link>
                <Link to="/my-materials" className="btn btn-secondary">📖 My Library</Link>
              </>
            )}
          </div>
        </div>

        {/* Profile Summary */}
        <div className="card">
          <h2 className="section-title">👤 Profile Summary</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Role</span>
              <span className={`badge badge-${user?.role === 'trainer' ? 'cyan' : 'primary'}`}>{user?.role}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="text-muted">Email</span>
              <span style={{ fontSize: '0.85rem' }}>{user?.email}</span>
            </div>
            {isLearner && user?.learnerProfile?.learningAreas?.length > 0 && (
              <div>
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Learning Areas:</span>
                <div className="tags-wrap" style={{ marginTop: '0.4rem' }}>
                  {user.learnerProfile.learningAreas.slice(0, 5).map(a => (
                    <span key={a} className="badge badge-primary">{a}</span>
                  ))}
                </div>
              </div>
            )}
            {isTrainer && user?.trainerProfile?.expertiseAreas?.length > 0 && (
              <div>
                <span className="text-muted" style={{ fontSize: '0.85rem' }}>Expertise:</span>
                <div className="tags-wrap" style={{ marginTop: '0.4rem' }}>
                  {user.trainerProfile.expertiseAreas.slice(0, 5).map(a => (
                    <span key={a} className="badge badge-cyan">{a}</span>
                  ))}
                </div>
              </div>
            )}
            <Link to="/profile" className="btn btn-secondary btn-sm" style={{ marginTop: '0.5rem' }}>
              ✏️ Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Queries */}
      {recentQueries.length > 0 && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h2 className="section-title" style={{ margin: 0 }}>📋 Recent Queries</h2>
            <Link to="/my-queries" className="btn btn-secondary btn-sm">View All</Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {recentQueries.map(q => (
              <div key={q._id} className="query-item">
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{q.subject}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                    {isLearner ? `Trainer: ${q.trainer?.name}` : `Learner: ${q.learner?.name}`}
                  </div>
                </div>
                <span className={`badge badge-${q.status === 'resolved' ? 'success' : q.status === 'unresolved' ? 'danger' : 'warning'}`}>
                  {q.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .dash-hero { display:flex; justify-content:space-between; align-items:flex-start; gap:1rem; margin-bottom:2rem; flex-wrap:wrap; }
        .dash-hi { font-size:0.9rem; color:var(--text-muted); margin-bottom:0.25rem; }
        .dash-uid { min-width:180px; }
        .query-item { display:flex; align-items:center; gap:1rem; padding:0.75rem; background:rgba(255,255,255,0.03); border:1px solid var(--border); border-radius:var(--radius-sm); }
        @media (max-width:768px) { .grid-4{grid-template-columns:repeat(2,1fr)} }
        @media (max-width:480px) { .grid-4{grid-template-columns:1fr} .dash-uid{display:none} }
      `}</style>
    </div>
  );
}
