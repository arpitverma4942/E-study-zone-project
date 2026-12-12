import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import toast from 'react-hot-toast';

const IT_TOPICS = [
  'JavaScript','React','Node.js','Python','Java','C++','MongoDB','SQL',
  'Machine Learning','AI','Data Science','DevOps','Docker','AWS','Cybersecurity',
  'UI/UX','Flutter','Android','iOS','TypeScript','GraphQL','REST API','Git',
  'Linux','Networking','Cloud Computing','Blockchain','React Native','Vue.js','Angular',
];

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', bio: '', learnerProfile: {}, trainerProfile: {} });
  const [loading, setLoading] = useState(false);
  const [areas, setAreas] = useState([]);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        bio: user.bio || '',
        learnerProfile: user.learnerProfile || {},
        trainerProfile: user.trainerProfile || {},
      });
      if (user.role === 'learner') setAreas(user.learnerProfile?.learningAreas || []);
      if (user.role === 'trainer') setAreas(user.trainerProfile?.expertiseAreas || []);
    }
  }, [user]);

  const toggleArea = (topic) => {
    setAreas(a => a.includes(topic) ? a.filter(x => x !== topic) : [...a, topic]);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form };
      if (user.role === 'learner') payload.learnerProfile = { ...form.learnerProfile, learningAreas: areas };
      if (user.role === 'trainer') payload.trainerProfile = { ...form.trainerProfile, expertiseAreas: areas };
      await API.put('/api/auth/profile', payload);
      await refreshUser();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Error saving profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">👤 My Profile</h1>
      <p className="page-subtitle">Update your personal information and preferences</p>

      <div className="grid grid-2" style={{ alignItems: 'flex-start' }}>
        {/* Profile Card */}
        <div className="card" style={{ textAlign: 'center', padding: '2rem' }}>
          <div style={{ width:80,height:80,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--secondary))',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:800,fontSize:'2rem',margin:'0 auto 1rem' }}>
            {user?.name?.charAt(0)}
          </div>
          <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{user?.name}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{user?.email}</div>
          <div style={{ marginTop: '0.5rem' }}>
            <span className={`badge badge-${user?.role === 'trainer' ? 'cyan' : user?.role === 'admin' ? 'danger' : 'primary'}`}>
              {user?.role}
            </span>
          </div>
          <div className="mono" style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-dim)', background: 'rgba(255,255,255,0.05)', padding: '0.4rem 0.75rem', borderRadius: 100, display: 'inline-block' }}>
            {user?.uniqueId}
          </div>
          <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Member since {new Date(user?.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* Edit Form */}
        <div className="card">
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-textarea" rows={3} value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} placeholder="Tell us about yourself..." />
            </div>

            {user?.role === 'learner' && (
              <div className="form-group">
                <label className="form-label">Learning Level</label>
                <select className="form-select" value={form.learnerProfile?.level || 'beginner'}
                  onChange={e => setForm(f => ({ ...f, learnerProfile: { ...f.learnerProfile, level: e.target.value } }))}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            )}
            {user?.role === 'trainer' && (
              <>
                <div className="form-group">
                  <label className="form-label">Qualifications</label>
                  <input className="form-input" value={form.trainerProfile?.qualifications || ''}
                    onChange={e => setForm(f => ({ ...f, trainerProfile: { ...f.trainerProfile, qualifications: e.target.value } }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience (years)</label>
                  <input className="form-input" type="number" value={form.trainerProfile?.experience || ''}
                    onChange={e => setForm(f => ({ ...f, trainerProfile: { ...f.trainerProfile, experience: e.target.value } }))} />
                </div>
              </>
            )}

            <div className="form-group">
              <label className="form-label">
                {user?.role === 'learner' ? 'Learning Areas' : 'Expertise Areas'}
              </label>
              <div className="topic-grid">
                {IT_TOPICS.map(t => (
                  <button key={t} type="button" className={`topic-chip ${areas.includes(t) ? 'selected' : ''}`} onClick={() => toggleArea(t)}>
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? '⏳ Saving...' : '💾 Save Changes'}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        .topic-grid { display:flex;flex-wrap:wrap;gap:0.4rem;padding:0.5rem;background:rgba(0,0,0,0.2);border-radius:var(--radius-sm);max-height:180px;overflow-y:auto; }
        .topic-chip { padding:0.3rem 0.7rem;border:1px solid var(--border);border-radius:100px;background:rgba(255,255,255,0.04);color:var(--text-muted);font-size:0.78rem;font-weight:500;cursor:pointer;transition:all 0.15s;font-family:var(--font); }
        .topic-chip.selected { border-color:var(--primary);background:rgba(79,70,229,0.2);color:var(--primary-light); }
        @media (max-width:768px) { .grid-2{grid-template-columns:1fr} }
      `}</style>
    </div>
  );
}
