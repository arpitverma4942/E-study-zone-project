import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function FindTrainers() {
  const { user, refreshUser } = useAuth();
  const [trainers, setTrainers] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sending, setSending] = useState({});

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    API.get('/api/users/trainers').then(r => {
      setTrainers(r.data);
      setFiltered(r.data);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(trainers.filter(t =>
      t.name.toLowerCase().includes(q) ||
      t.trainerProfile?.expertiseAreas?.some(a => a.toLowerCase().includes(q))
    ));
  }, [search, trainers]);

  const sendRequest = async (trainerId) => {
    setSending(s => ({ ...s, [trainerId]: true }));
    try {
      await API.post(`/api/users/request/${trainerId}`);
      toast.success('Connection request sent!');
      await refreshUser();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error sending request');
    } finally {
      setSending(s => ({ ...s, [trainerId]: false }));
    }
  };

  const getStatus = (trainerId) => {
    if (user?.connectedUsers?.some(c => c._id === trainerId || c === trainerId)) return 'connected';
    if (user?.sentRequests?.some(c => c === trainerId || c._id === trainerId)) return 'sent';
    return 'none';
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <h1 className="page-title">🔍 Find Trainers</h1>
      <p className="page-subtitle">Connect with expert trainers matching your learning interests</p>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <input
          className="form-input"
          placeholder="Search by name or expertise (e.g. React, Python, AWS)..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="icon">🔍</div>
          <h3>No trainers found</h3>
          <p>Try a different search term</p>
        </div>
      ) : (
        <div className="grid grid-auto">
          {filtered.map(trainer => {
            const status = getStatus(trainer._id);
            return (
              <div key={trainer._id} className="card trainer-card">
                <div className="trainer-header">
                  <div className="trainer-avatar">{trainer.name.charAt(0)}</div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{trainer.name}</div>
                    <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{trainer.uniqueId}</div>
                  </div>
                </div>

                {trainer.trainerProfile?.qualifications && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '0.5rem 0' }}>
                    🎓 {trainer.trainerProfile.qualifications}
                  </div>
                )}
                {trainer.trainerProfile?.experience > 0 && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    💼 {trainer.trainerProfile.experience} years experience
                  </div>
                )}

                <div className="tags-wrap">
                  {trainer.trainerProfile?.expertiseAreas?.slice(0, 6).map(a => (
                    <span key={a} className="badge badge-cyan">{a}</span>
                  ))}
                </div>

                <div style={{ marginTop: '1rem' }}>
                  {status === 'connected' ? (
                    <span className="badge badge-success" style={{ fontSize: '0.85rem', padding: '0.4rem 0.9rem' }}>✅ Connected</span>
                  ) : status === 'sent' ? (
                    <span className="badge badge-warning" style={{ fontSize: '0.85rem', padding: '0.4rem 0.9rem' }}>⏳ Request Sent</span>
                  ) : (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => sendRequest(trainer._id)}
                      disabled={sending[trainer._id]}>
                      {sending[trainer._id] ? '⏳ Sending...' : '🤝 Send Request'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .trainer-card { transition: transform 0.2s; }
        .trainer-card:hover { transform: translateY(-2px); }
        .trainer-header { display:flex; align-items:center; gap:0.75rem; margin-bottom:0.75rem; }
        .trainer-avatar {
          width:44px; height:44px;
          border-radius:50%;
          background:linear-gradient(135deg,var(--primary),var(--secondary));
          display:flex;align-items:center;justify-content:center;
          font-weight:700;font-size:1.1rem;flex-shrink:0;
        }
      `}</style>
    </div>
  );
}
