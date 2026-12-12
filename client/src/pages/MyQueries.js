import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function MyQueries() {
  const { user } = useAuth();
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [answerModal, setAnswerModal] = useState(null);
  const [connected, setConnected] = useState([]);
  const [form, setForm] = useState({ trainerId: '', subject: '', question: '', topic: '' });
  const [answerForm, setAnswerForm] = useState({ answer: '', status: 'resolved' });
  const [submitting, setSubmitting] = useState(false);

  const isLearner = user?.role === 'learner';

  useEffect(() => {
    fetchData();
    if (isLearner) fetchConnected();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = () => {
    API.get('/api/queries/my').then(r => setQueries(r.data)).finally(() => setLoading(false));
  };

  const fetchConnected = async () => {
    try {
      const res = await API.get('/api/auth/me');
      setConnected(res.data.connectedUsers?.filter(u => u.role === 'trainer') || []);
    } catch {}
  };

  const submitQuery = async () => {
    if (!form.trainerId || !form.subject || !form.question) {
      toast.error('Fill all required fields'); return;
    }
    setSubmitting(true);
    try {
      await API.post('/api/queries', form);
      toast.success('Query submitted!');
      setForm({ trainerId: '', subject: '', question: '', topic: '' });
      setShowForm(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error submitting query');
    } finally {
      setSubmitting(false);
    }
  };

  const submitAnswer = async () => {
    if (!answerForm.answer) { toast.error('Enter an answer'); return; }
    setSubmitting(true);
    try {
      await API.put(`/api/queries/${answerModal._id}/answer`, answerForm);
      toast.success('Answer submitted!');
      setAnswerModal(null);
      setAnswerForm({ answer: '', status: 'resolved' });
      fetchData();
    } catch (err) {
      toast.error('Error submitting answer');
    } finally {
      setSubmitting(false);
    }
  };

  const deleteQuery = async (id) => {
    if (!window.confirm('Delete this query?')) return;
    await API.delete(`/api/queries/${id}`);
    toast.success('Deleted');
    fetchData();
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  return (
    <div className="page-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="page-title">❓ {isLearner ? 'My Queries' : 'Learner Queries'}</h1>
          <p className="page-subtitle">{isLearner ? 'Ask questions to your connected trainers' : 'Answer your learners\' questions'}</p>
        </div>
        {isLearner && (
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? '✕ Cancel' : '➕ Ask Query'}
          </button>
        )}
      </div>

      {/* New Query Form */}
      {showForm && isLearner && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 className="section-title">📝 New Query</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="form-group">
              <label className="form-label">Select Trainer *</label>
              <select className="form-select" value={form.trainerId}
                onChange={e => setForm(f => ({ ...f, trainerId: e.target.value }))}>
                <option value="">-- Choose a connected trainer --</option>
                {connected.map(t => (
                  <option key={t._id} value={t._id}>{t.name} ({t.uniqueId})</option>
                ))}
              </select>
              {connected.length === 0 && (
                <p style={{ fontSize: '0.8rem', color: 'var(--accent)', marginTop: '0.3rem' }}>
                  ⚠️ Connect with trainers first from "Find Trainers"
                </p>
              )}
            </div>
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <input className="form-input" placeholder="e.g. React Hooks" value={form.subject}
                onChange={e => setForm(f => ({ ...f, subject: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Topic / Area</label>
              <input className="form-input" placeholder="e.g. useState, useEffect..." value={form.topic}
                onChange={e => setForm(f => ({ ...f, topic: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Your Question *</label>
              <textarea className="form-textarea" rows={4}
                placeholder="Describe your question in detail..."
                value={form.question}
                onChange={e => setForm(f => ({ ...f, question: e.target.value }))} />
            </div>
            <button className="btn btn-primary" onClick={submitQuery} disabled={submitting}>
              {submitting ? '⏳ Submitting...' : '🚀 Submit Query'}
            </button>
          </div>
        </div>
      )}

      {/* Queries List */}
      {queries.length === 0 ? (
        <div className="empty-state">
          <div className="icon">❓</div>
          <h3>No queries yet</h3>
          <p>{isLearner ? 'Click "Ask Query" to get started' : 'No learner queries yet'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {queries.map(q => (
            <div key={q._id} className="card query-card">
              <div className="query-top">
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>{q.subject}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                    {isLearner ? `Trainer: ${q.trainer?.name} (${q.trainer?.uniqueId})` : `Learner: ${q.learner?.name} (${q.learner?.uniqueId})`}
                    {q.topic && ` • ${q.topic}`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className={`badge badge-${q.status === 'resolved' ? 'success' : q.status === 'unresolved' ? 'danger' : 'warning'}`}>
                    {q.status}
                  </span>
                  <button className="btn-icon" onClick={() => deleteQuery(q._id)} title="Delete">🗑️</button>
                </div>
              </div>

              <div className="query-question">
                <strong style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Question:</strong>
                <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>{q.question}</p>
              </div>

              {q.answer && (
                <div className="query-answer">
                  <strong style={{ fontSize: '0.8rem', color: 'var(--success)' }}>✅ Answer:</strong>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>{q.answer}</p>
                </div>
              )}

              {!isLearner && q.status === 'pending' && (
                <button className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem', alignSelf: 'flex-start' }}
                  onClick={() => setAnswerModal(q)}>
                  ✍️ Answer this Query
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Answer Modal */}
      {answerModal && (
        <div className="modal-overlay" onClick={() => setAnswerModal(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2 className="section-title">✍️ Answer Query</h2>
            <div className="query-question" style={{ marginBottom: '1rem' }}>
              <strong style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Question:</strong>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>{answerModal.question}</p>
            </div>
            <div className="form-group">
              <label className="form-label">Your Answer</label>
              <textarea className="form-textarea" rows={5} value={answerForm.answer}
                onChange={e => setAnswerForm(f => ({ ...f, answer: e.target.value }))}
                placeholder="Provide a detailed answer..." />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={answerForm.status}
                onChange={e => setAnswerForm(f => ({ ...f, status: e.target.value }))}>
                <option value="resolved">Resolved ✅</option>
                <option value="unresolved">Unresolved ❌</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button className="btn btn-secondary" onClick={() => setAnswerModal(null)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={submitAnswer} disabled={submitting}>
                {submitting ? '⏳...' : '📤 Submit Answer'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .query-card { display:flex; flex-direction:column; gap:0.75rem; }
        .query-top { display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap; }
        .query-question { background:rgba(255,255,255,0.03); border-left:3px solid var(--primary); padding:0.75rem; border-radius:0 var(--radius-sm) var(--radius-sm) 0; }
        .query-answer { background:rgba(16,185,129,0.06); border-left:3px solid var(--success); padding:0.75rem; border-radius:0 var(--radius-sm) var(--radius-sm) 0; }
        .modal-overlay { position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:200;padding:1rem; }
        .modal-card { background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);padding:2rem;width:100%;max-width:500px;max-height:90vh;overflow-y:auto; }
      `}</style>
    </div>
  );
}
