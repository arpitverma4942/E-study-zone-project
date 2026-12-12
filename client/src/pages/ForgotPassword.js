import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [hintQuestion, setHintQuestion] = useState('');
  const [form, setForm] = useState({ hintAnswer: '', newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchHint = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      // We'll just move to step 2 and let the reset API handle validation
      setStep(2);
    } catch (err) {
      setError('User not found');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError('');
    if (form.newPassword !== form.confirm) {
      setError('Passwords do not match');
      return;
    }
    if (form.newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await API.post('/api/auth/forgot-password', {
        email,
        hintAnswer: form.hintAnswer,
        newPassword: form.newPassword,
      });
      toast.success('Password reset successful! Please login.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Reset failed. Check your hint answer.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">🔑</div>
          <h1>Reset Password</h1>
          <p>Use your hint answer to reset</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {step === 1 && (
          <form onSubmit={fetchHint} className="auth-form">
            <div className="form-group">
              <label className="form-label">Registered Email</label>
              <input
                className="form-input"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? '⏳...' : '➡️ Continue'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleReset} className="auth-form">
            <div className="form-group">
              <label className="form-label">Hint Answer</label>
              <input
                className="form-input"
                placeholder="Your hint answer..."
                value={form.hintAnswer}
                onChange={e => setForm(f => ({ ...f, hintAnswer: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Min 6 characters"
                value={form.newPassword}
                onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                className="form-input"
                type="password"
                placeholder="Repeat password"
                value={form.confirm}
                onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
                required
              />
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? '⏳ Resetting...' : '🔐 Reset Password'}
            </button>
          </form>
        )}

        <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem' }}>
          <Link to="/login" style={{ color: 'var(--primary-light)' }}>← Back to Login</Link>
        </div>
      </div>

      <style>{`
        .auth-page { min-height:100vh;display:flex;align-items:center;justify-content:center;padding:1.5rem;position:relative;overflow:hidden; }
        .auth-bg { position:fixed;inset:0;background:radial-gradient(ellipse 60% 50% at 20% 30%,rgba(79,70,229,0.15) 0%,transparent 70%),radial-gradient(ellipse 50% 40% at 80% 70%,rgba(6,182,212,0.1) 0%,transparent 70%),var(--bg);z-index:-1; }
        .auth-card { width:100%;max-width:420px;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);padding:2.5rem 2rem;box-shadow:var(--shadow-lg);animation:fadeSlideUp 0.4s ease; }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .auth-logo { text-align:center;margin-bottom:2rem; }
        .auth-logo-icon { width:56px;height:56px;background:linear-gradient(135deg,var(--primary),var(--secondary));border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1.6rem;font-weight:800;color:#fff;margin:0 auto 0.75rem; }
        .auth-logo h1 { font-size:1.5rem;font-weight:800;margin-bottom:0.25rem; }
        .auth-logo p { color:var(--text-muted);font-size:0.9rem; }
        .auth-form { display:flex;flex-direction:column;gap:1rem; }
      `}</style>
    </div>
  );
}
