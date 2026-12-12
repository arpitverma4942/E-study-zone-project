// Library.js
import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';

export function Library() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    API.get('/api/materials').then(r => setMaterials(r.data)).finally(() => setLoading(false));
  }, []);

  const filtered = materials.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()) ||
    m.topic.toLowerCase().includes(search.toLowerCase())
  );

  const handleDownload = async (m) => {
    await API.put(`/api/materials/${m._id}/download`);
    if (m.externalLink) window.open(m.externalLink, '_blank');
    else toast.success('Download tracked!');
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <h1 className="page-title">📚 Study Library</h1>
      <p className="page-subtitle">Browse study materials shared by our expert trainers</p>
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <input className="form-input" placeholder="Search by title or topic..." value={search}
          onChange={e => setSearch(e.target.value)} />
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state"><div className="icon">📚</div><h3>No materials found</h3></div>
      ) : (
        <div className="grid grid-auto">
          {filtered.map(m => (
            <div key={m._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <span className="badge badge-primary">{m.topic}</span>
                <span className="badge badge-cyan">{m.fileType}</span>
              </div>
              <div style={{ fontWeight: 700, fontSize: '1rem' }}>{m.title}</div>
              {m.description && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{m.description}</p>}
              {m.content && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', maxHeight: '80px', overflow: 'hidden' }}>{m.content}</p>}
              <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                By {m.trainer?.name} • {m.downloads} downloads
              </div>
              <button className="btn btn-primary btn-sm" onClick={() => handleDownload(m)}>
                ⬇️ {m.externalLink ? 'Open Link' : 'Download'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function UploadMaterial() {
  const [form, setForm] = useState({ title: '', description: '', topic: '', fileType: 'text', content: '', externalLink: '', isPublic: true });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.topic) { toast.error('Fill required fields'); return; }
    setLoading(true);
    try {
      await API.post('/api/materials', form);
      toast.success('Material uploaded!');
      setForm({ title: '', description: '', topic: '', fileType: 'text', content: '', externalLink: '', isPublic: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error uploading');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">⬆️ Upload Study Material</h1>
      <p className="page-subtitle">Share your knowledge with learners worldwide</p>
      <div className="card" style={{ maxWidth: 600 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input className="form-input" placeholder="e.g. React Hooks Complete Guide" value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Topic / Subject *</label>
            <input className="form-input" placeholder="e.g. React" value={form.topic}
              onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} required />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" rows={2} placeholder="Brief description..." value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Material Type</label>
            <select className="form-select" value={form.fileType}
              onChange={e => setForm(f => ({ ...f, fileType: e.target.value }))}>
              <option value="text">Text/Notes</option>
              <option value="link">External Link</option>
              <option value="pdf">PDF</option>
              <option value="video">Video</option>
              <option value="doc">Document</option>
            </select>
          </div>
          {(form.fileType === 'text' || form.fileType === 'pdf' || form.fileType === 'doc') && (
            <div className="form-group">
              <label className="form-label">Content / Notes</label>
              <textarea className="form-textarea" rows={6} placeholder="Paste your content here..." value={form.content}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))} />
            </div>
          )}
          {(form.fileType === 'link' || form.fileType === 'video') && (
            <div className="form-group">
              <label className="form-label">External URL</label>
              <input className="form-input" type="url" placeholder="https://..." value={form.externalLink}
                onChange={e => setForm(f => ({ ...f, externalLink: e.target.value }))} />
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input type="checkbox" id="isPublic" checked={form.isPublic}
              onChange={e => setForm(f => ({ ...f, isPublic: e.target.checked }))} />
            <label htmlFor="isPublic" className="form-label" style={{ margin: 0 }}>Make public in library</label>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? '⏳ Uploading...' : '🚀 Upload Material'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function MyMaterials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    API.get('/api/materials/my').then(r => setMaterials(r.data)).finally(() => setLoading(false));
  }, []);

  const deleteMaterial = async (id) => {
    if (!window.confirm('Delete this material?')) return;
    await API.delete(`/api/materials/${id}`);
    toast.success('Deleted');
    setMaterials(m => m.filter(x => x._id !== id));
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <h1 className="page-title">📖 My Materials</h1>
      <p className="page-subtitle">Manage your uploaded study materials</p>
      {materials.length === 0 ? (
        <div className="empty-state"><div className="icon">📖</div><h3>No materials yet</h3><p>Upload your first material</p></div>
      ) : (
        <div className="grid grid-auto">
          {materials.map(m => (
            <div key={m._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="badge badge-primary">{m.topic}</span>
                <span className="badge badge-cyan">{m.fileType}</span>
              </div>
              <div style={{ fontWeight: 700 }}>{m.title}</div>
              {m.description && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{m.description}</p>}
              <div style={{ fontSize: '0.78rem', color: 'var(--text-dim)', marginTop: '0.5rem' }}>
                {m.downloads} downloads • {m.isPublic ? '🌍 Public' : '🔒 Private'}
              </div>
              <button className="btn btn-danger btn-sm" style={{ marginTop: '0.75rem' }} onClick={() => deleteMaterial(m._id)}>
                🗑️ Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TrainerRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState({});

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    API.get('/api/users/pending-requests').then(r => setRequests(r.data)).finally(() => setLoading(false));
  }, []);

  const handle = async (learnerId, action) => {
    setProcessing(p => ({ ...p, [learnerId]: true }));
    try {
      await API.post(`/api/users/${action}/${learnerId}`);
      toast.success(action === 'accept' ? 'Request accepted!' : 'Request rejected');
      setRequests(r => r.filter(x => x._id !== learnerId));
    } catch (err) {
      toast.error('Error processing request');
    } finally {
      setProcessing(p => ({ ...p, [learnerId]: false }));
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <h1 className="page-title">🤝 Connection Requests</h1>
      <p className="page-subtitle">Learners who want to connect with you</p>
      {requests.length === 0 ? (
        <div className="empty-state"><div className="icon">🤝</div><h3>No pending requests</h3></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requests.map(learner => (
            <div key={learner._id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width:44,height:44,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--secondary))',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'1.1rem' }}>
                  {learner.name.charAt(0)}
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{learner.name}</div>
                  <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>{learner.uniqueId}</div>
                  <div className="tags-wrap" style={{ marginTop: '0.3rem' }}>
                    {learner.learnerProfile?.learningAreas?.slice(0,4).map(a => (
                      <span key={a} className="badge badge-primary">{a}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button className="btn btn-success btn-sm" onClick={() => handle(learner._id, 'accept')} disabled={processing[learner._id]}>✅ Accept</button>
                <button className="btn btn-danger btn-sm" onClick={() => handle(learner._id, 'reject')} disabled={processing[learner._id]}>❌ Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function Suggestions() {
  const [form, setForm] = useState({ message: '', category: 'feedback' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.message) { toast.error('Enter a message'); return; }
    setLoading(true);
    try {
      await API.post('/api/suggestions', form);
      toast.success('Suggestion sent to admin!');
      setForm({ message: '', category: 'feedback' });
    } catch (err) {
      toast.error('Error sending suggestion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">💬 Suggestion Box</h1>
      <p className="page-subtitle">Share your feedback or suggestions with the admin</p>
      <div className="card" style={{ maxWidth: 560 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
              <option value="feedback">💬 Feedback</option>
              <option value="bug">🐛 Bug Report</option>
              <option value="feature">✨ Feature Request</option>
              <option value="other">📌 Other</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Your Message</label>
            <textarea className="form-textarea" rows={5} value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              placeholder="Share your thoughts, ideas, or report issues..." required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? '⏳ Sending...' : '📤 Send Suggestion'}
          </button>
        </form>
      </div>
    </div>
  );
}
