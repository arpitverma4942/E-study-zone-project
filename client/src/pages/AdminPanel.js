import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function AdminPanel() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [queries, setQueries] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [userFilter, setUserFilter] = useState('');
  const [search, setSearch] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [s, u, q, m, sg] = await Promise.all([
        API.get('/api/admin/stats'),
        API.get('/api/admin/users'),
        API.get('/api/admin/queries'),
        API.get('/api/admin/materials'),
        API.get('/api/suggestions'),
      ]);
      setStats(s.data); setUsers(u.data); setQueries(q.data);
      setMaterials(m.data); setSuggestions(sg.data);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const toggleUser = async (id) => {
    try {
      const res = await API.put(`/api/admin/users/${id}/toggle`);
      setUsers(u => u.map(x => x._id === id ? { ...x, isActive: res.data.isActive } : x));
      toast.success(res.data.message);
    } catch { toast.error('Error'); }
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    await API.delete(`/api/admin/users/${id}`);
    setUsers(u => u.filter(x => x._id !== id));
    toast.success('User deleted');
  };

  const deleteSuggestion = async (id) => {
    await API.delete(`/api/suggestions/${id}`);
    setSuggestions(s => s.filter(x => x._id !== id));
    toast.success('Deleted');
  };

  const deleteQuery = async (id) => {
    await API.delete(`/api/queries/${id}`);
    setQueries(q => q.filter(x => x._id !== id));
    toast.success('Deleted');
  };

  const deleteMaterial = async (id) => {
    await API.delete(`/api/materials/${id}`);
    setMaterials(m => m.filter(x => x._id !== id));
    toast.success('Deleted');
  };

  const filteredUsers = users.filter(u =>
    (!userFilter || u.role === userFilter) &&
    (!search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
  );

  const TABS = ['overview', 'users', 'queries', 'materials', 'suggestions'];

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <h1 className="page-title">⚙️ Admin Panel</h1>
      <p className="page-subtitle">Full control over the E-Study Zone platform</p>

      {/* Tab Bar */}
      <div className="tab-bar">
        {TABS.map(t => (
          <button key={t} className={`tab-btn ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t === 'overview' && '📊'} {t === 'users' && '👥'} {t === 'queries' && '❓'}
            {t === 'materials' && '📚'} {t === 'suggestions' && '💬'}
            {' '}{t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div>
          <div className="grid grid-4" style={{ marginBottom: '2rem' }}>
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: '👥', color: 'var(--primary-light)', bg: 'rgba(79,70,229,0.15)' },
              { label: 'Learners', value: stats.learners, icon: '🎓', color: 'var(--secondary)', bg: 'rgba(6,182,212,0.15)' },
              { label: 'Trainers', value: stats.trainers, icon: '👨‍🏫', color: 'var(--success)', bg: 'rgba(16,185,129,0.15)' },
              { label: 'Total Queries', value: stats.queries, icon: '❓', color: 'var(--accent)', bg: 'rgba(245,158,11,0.15)' },
              { label: 'Materials', value: stats.materials, icon: '📚', color: 'var(--primary-light)', bg: 'rgba(79,70,229,0.15)' },
              { label: 'Unread Suggestions', value: stats.unreadSuggestions, icon: '💬', color: 'var(--danger)', bg: 'rgba(239,68,68,0.15)' },
            ].map(s => (
              <div key={s.label} className="stat-card">
                <div className="stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
                <div>
                  <div className="stat-value" style={{ color: s.color }}>{s.value ?? 0}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
          <div className="card">
            <h2 className="section-title">🚀 Admin Quick Actions</h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
              Use the tabs above to manage users, queries, materials, and suggestions.
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button className="btn btn-secondary" onClick={() => setTab('users')}>👥 Manage Users</button>
              <button className="btn btn-secondary" onClick={() => setTab('queries')}>❓ View Queries</button>
              <button className="btn btn-secondary" onClick={() => setTab('suggestions')}>💬 Read Suggestions</button>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {tab === 'users' && (
        <div>
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <input className="form-input" style={{ flex: 1, minWidth: 200 }} placeholder="Search by name or email..."
              value={search} onChange={e => setSearch(e.target.value)} />
            <select className="form-select" style={{ width: 'auto' }} value={userFilter}
              onChange={e => setUserFilter(e.target.value)}>
              <option value="">All Roles</option>
              <option value="learner">Learners</option>
              <option value="trainer">Trainers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Name</th><th>Email</th><th>Unique ID</th><th>Role</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u._id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{u.email}</td>
                    <td><span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>{u.uniqueId}</span></td>
                    <td><span className={`badge badge-${u.role === 'trainer' ? 'cyan' : u.role === 'admin' ? 'danger' : 'primary'}`}>{u.role}</span></td>
                    <td><span className={`badge badge-${u.isActive ? 'success' : 'danger'}`}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <button className="btn btn-sm btn-secondary" onClick={() => toggleUser(u._id)}>
                          {u.isActive ? '🚫' : '✅'}
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => deleteUser(u._id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Queries Tab */}
      {tab === 'queries' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Subject</th><th>Learner</th><th>Trainer</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {queries.map(q => (
                <tr key={q._id}>
                  <td style={{ fontWeight: 600 }}>{q.subject}</td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{q.learner?.name}</td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{q.trainer?.name}</td>
                  <td><span className={`badge badge-${q.status === 'resolved' ? 'success' : q.status === 'unresolved' ? 'danger' : 'warning'}`}>{q.status}</span></td>
                  <td><button className="btn btn-sm btn-danger" onClick={() => deleteQuery(q._id)}>🗑️</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Materials Tab */}
      {tab === 'materials' && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Title</th><th>Topic</th><th>Trainer</th><th>Downloads</th><th>Type</th><th>Action</th></tr>
            </thead>
            <tbody>
              {materials.map(m => (
                <tr key={m._id}>
                  <td style={{ fontWeight: 600 }}>{m.title}</td>
                  <td><span className="badge badge-primary">{m.topic}</span></td>
                  <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{m.trainer?.name}</td>
                  <td>{m.downloads}</td>
                  <td><span className="badge badge-cyan">{m.fileType}</span></td>
                  <td><button className="btn btn-sm btn-danger" onClick={() => deleteMaterial(m._id)}>🗑️</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Suggestions Tab */}
      {tab === 'suggestions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {suggestions.length === 0 ? (
            <div className="empty-state"><div className="icon">💬</div><h3>No suggestions yet</h3></div>
          ) : suggestions.map(s => (
            <div key={s._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{s.user?.name}
                    <span className={`badge badge-${s.userRole === 'trainer' ? 'cyan' : 'primary'}`} style={{ marginLeft: '0.5rem' }}>{s.userRole}</span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>{s.user?.email} • {new Date(s.createdAt).toLocaleDateString()}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span className="badge badge-warning">{s.category}</span>
                  <button className="btn btn-sm btn-danger" onClick={() => deleteSuggestion(s._id)}>🗑️</button>
                </div>
              </div>
              <p style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>{s.message}</p>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .tab-bar { display:flex; gap:0.4rem; flex-wrap:wrap; margin-bottom:1.5rem; background:rgba(255,255,255,0.03); padding:0.4rem; border-radius:var(--radius-sm); border:1px solid var(--border); }
        .tab-btn { padding:0.5rem 1rem; border:none; border-radius:var(--radius-sm); background:transparent; color:var(--text-muted); font-family:var(--font); font-size:0.85rem; font-weight:600; cursor:pointer; transition:all 0.15s; }
        .tab-btn:hover { background:rgba(255,255,255,0.06); color:var(--text); }
        .tab-btn.active { background:var(--primary); color:#fff; }
        @media (max-width:768px) { .grid-4{grid-template-columns:repeat(2,1fr)} }
        @media (max-width:480px) { .grid-4{grid-template-columns:1fr} .tab-btn{font-size:0.78rem;padding:0.4rem 0.7rem} }
      `}</style>
    </div>
  );
}
