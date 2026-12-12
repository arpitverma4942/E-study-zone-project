import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const IT_TOPICS = [
  'JavaScript','React','Node.js','Python','Java','C++','MongoDB','SQL',
  'Machine Learning','AI','Data Science','DevOps','Docker','AWS','Cybersecurity',
  'UI/UX','Flutter','Android','iOS','TypeScript','GraphQL','REST API','Git',
  'Linux','Networking','Cloud Computing','Blockchain','React Native','Vue.js','Angular',
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirm: '',
    role: 'learner', phone: '',
    hintQuestion: '', hintAnswer: '',
    learningAreas: [], expertiseAreas: [],
    level: 'beginner', qualifications: '', experience: '',
  });

  const toggleTopic = (topic, field) => {
    setForm(f => ({
      ...f,
      [field]: f[field].includes(topic)
        ? f[field].filter(t => t !== topic)
        : [...f[field], topic],
    }));
  };

  const handleSubmit = async () => {
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const payload = {
        name: form.name, email: form.email, password: form.password,
        role: form.role, phone: form.phone,
        hintQuestion: form.hintQuestion, hintAnswer: form.hintAnswer,
        learnerProfile: { learningAreas: form.learningAreas, level: form.level },
        trainerProfile: {
          expertiseAreas: form.expertiseAreas,
          qualifications: form.qualifications,
          experience: Number(form.experience),
        },
      };
      await register(payload);
      toast.success('Account created! Welcome 🎉');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || 'Registration failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-logo">
          <div className="auth-logo-icon">E</div>
          <h1>Create Account</h1>
          <p>Join E-Study Zone as a {form.role}</p>
        </div>

        {/* Progress */}
        <div className="reg-steps">
          {[1,2,3].map(s => (
            <div key={s} className={`reg-step ${step >= s ? 'active' : ''}`}>{s}</div>
          ))}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="auth-form">
            <div className="role-selector">
              {['learner','trainer'].map(r => (
                <button key={r} type="button"
                  className={`role-btn ${form.role === r ? 'active' : ''}`}
                  onClick={() => setForm(f => ({ ...f, role: r }))}>
                  {r === 'learner' ? '🎓 Learner' : '👨‍🏫 Trainer'}
                </button>
              ))}
            </div>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="John Doe" value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-input" type="email" placeholder="your@email.com" value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone (optional)</label>
              <input className="form-input" placeholder="+91 XXXXX XXXXX" value={form.phone}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input className="form-input" type="password" placeholder="Min 6 characters" value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))} required />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" placeholder="Repeat password" value={form.confirm}
                onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))} required />
            </div>
            <button className="btn btn-primary btn-full"
              onClick={() => { if (form.name && form.email && form.password) setStep(2); else setError('Fill all required fields'); }}>
              Next →
            </button>
          </div>
        )}

        {/* Step 2: Topic Areas */}
        {step === 2 && (
          <div className="auth-form">
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              {form.role === 'learner' ? '📌 Select topics you want to learn:' : '🏆 Select your areas of expertise:'}
            </p>
            <div className="topic-grid">
              {IT_TOPICS.map(t => {
                const field = form.role === 'learner' ? 'learningAreas' : 'expertiseAreas';
                const selected = form[field].includes(t);
                return (
                  <button key={t} type="button"
                    className={`topic-chip ${selected ? 'selected' : ''}`}
                    onClick={() => toggleTopic(t, field)}>
                    {t}
                  </button>
                );
              })}
            </div>
            {form.role === 'learner' && (
              <div className="form-group" style={{ marginTop: '0.75rem' }}>
                <label className="form-label">Your Level</label>
                <select className="form-select" value={form.level}
                  onChange={e => setForm(f => ({ ...f, level: e.target.value }))}>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
            )}
            {form.role === 'trainer' && (
              <>
                <div className="form-group" style={{ marginTop: '0.75rem' }}>
                  <label className="form-label">Qualifications</label>
                  <input className="form-input" placeholder="B.Tech CS, MCA..." value={form.qualifications}
                    onChange={e => setForm(f => ({ ...f, qualifications: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Years of Experience</label>
                  <input className="form-input" type="number" placeholder="3" value={form.experience}
                    onChange={e => setForm(f => ({ ...f, experience: e.target.value }))} />
                </div>
              </>
            )}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-secondary" onClick={() => setStep(1)}>← Back</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => setStep(3)}>Next →</button>
            </div>
          </div>
        )}

        {/* Step 3: Security */}
        {step === 3 && (
          <div className="auth-form">
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
              🔒 Set a hint question in case you forget your password:
            </p>
            <div className="form-group">
              <label className="form-label">Hint Question</label>
              <input className="form-input" placeholder="e.g. What is your pet's name?" value={form.hintQuestion}
                onChange={e => setForm(f => ({ ...f, hintQuestion: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Hint Answer</label>
              <input className="form-input" placeholder="Your answer..." value={form.hintAnswer}
                onChange={e => setForm(f => ({ ...f, hintAnswer: e.target.value }))} />
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-secondary" onClick={() => setStep(2)}>← Back</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={handleSubmit} disabled={loading}>
                {loading ? '⏳ Creating...' : '✅ Create Account'}
              </button>
            </div>
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Sign in</Link>
        </div>
      </div>

      <style>{`
        .auth-page { min-height:100vh; display:flex; align-items:center; justify-content:center; padding:1.5rem; position:relative; overflow:hidden; }
        .auth-bg { position:fixed; inset:0; background: radial-gradient(ellipse 60% 50% at 20% 30%, rgba(79,70,229,0.15) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 80% 70%, rgba(6,182,212,0.1) 0%, transparent 70%), var(--bg); z-index:-1; }
        .auth-card { width:100%; max-width:420px; background:var(--bg-card); border:1px solid var(--border); border-radius:var(--radius-lg); padding:2rem 1.75rem; box-shadow:var(--shadow-lg); animation: fadeSlideUp 0.4s ease; }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .auth-logo { text-align:center; margin-bottom:1.5rem; }
        .auth-logo-icon { width:48px;height:48px; background:linear-gradient(135deg,var(--primary),var(--secondary)); border-radius:12px; display:flex;align-items:center;justify-content:center; font-size:1.4rem;font-weight:800;color:#fff; margin:0 auto 0.6rem; }
        .auth-logo h1 { font-size:1.4rem;font-weight:800;margin-bottom:0.2rem; }
        .auth-logo p { color:var(--text-muted);font-size:0.85rem; }
        .auth-form { display:flex;flex-direction:column;gap:0.85rem; }
        .reg-steps { display:flex;align-items:center;justify-content:center;gap:0.5rem;margin-bottom:1.25rem; }
        .reg-step { width:32px;height:32px;border-radius:50%;background:rgba(255,255,255,0.08);border:2px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:0.8rem;font-weight:700;color:var(--text-dim);transition:all 0.2s; }
        .reg-step.active { background:var(--primary);border-color:var(--primary);color:#fff; }
        .role-selector { display:flex;gap:0.75rem; }
        .role-btn { flex:1;padding:0.7rem;border:1px solid var(--border);border-radius:var(--radius-sm);background:rgba(255,255,255,0.04);color:var(--text-muted);font-family:var(--font);font-weight:600;cursor:pointer;transition:all 0.2s;font-size:0.875rem; }
        .role-btn.active { border-color:var(--primary);background:rgba(79,70,229,0.15);color:var(--primary-light); }
        .topic-grid { display:flex;flex-wrap:wrap;gap:0.4rem;max-height:200px;overflow-y:auto;padding:0.5rem;background:rgba(0,0,0,0.2);border-radius:var(--radius-sm); }
        .topic-chip { padding:0.3rem 0.7rem;border:1px solid var(--border);border-radius:100px;background:rgba(255,255,255,0.04);color:var(--text-muted);font-size:0.78rem;font-weight:500;cursor:pointer;transition:all 0.15s;font-family:var(--font); }
        .topic-chip.selected { border-color:var(--primary);background:rgba(79,70,229,0.2);color:var(--primary-light); }
        @media (max-width:480px) { .auth-card{padding:1.5rem 1rem} }
      `}</style>
    </div>
  );
}
