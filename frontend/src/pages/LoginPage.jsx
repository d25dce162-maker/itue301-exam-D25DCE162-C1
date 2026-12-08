import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Stethoscope, Mail, Lock, CalendarCheck, ShieldCheck, Video, AlertCircle } from 'lucide-react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/api/v1/auth/login', { method: 'POST', body: { email, password } });
      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login">
      <section className="login-hero">
        <div className="logo logo-lg"><Stethoscope size={32} /> MediSlot</div>
        <h1>Book your clinic visit in under a minute.</h1>
        <ul className="hero-points">
          <li><CalendarCheck size={20} /> Pick a doctor, date and half-hour slot</li>
          <li><Video size={20} /> Save 20% when you choose a video consultation</li>
          <li><ShieldCheck size={20} /> Cancel any booked appointment from your dashboard</li>
        </ul>
      </section>
      <section className="login-form-wrap">
        <form className="card login-card" onSubmit={handleSubmit} noValidate>
          <h2>Sign in</h2>
          <p className="muted">Use the email and password you registered with.</p>
          {error && <div className="alert alert-error" role="alert"><AlertCircle size={18} /> {error}</div>}
          <label className="field">
            <span>Email</span>
            <div className="input-icon"><Mail size={18} />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
            </div>
          </label>
          <label className="field">
            <span>Password</span>
            <div className="input-icon"><Lock size={18} />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" required />
            </div>
          </label>
          <button className="btn btn-primary btn-block" disabled={loading || !email || !password}>
            {loading ? <><span className="spinner sm" /> Signing in…</> : 'Sign in'}
          </button>
        </form>
      </section>
    </div>
  );
}
