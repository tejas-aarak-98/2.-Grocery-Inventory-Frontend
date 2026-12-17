import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/format';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '', registrationCode: '' });
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/" replace />;

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    const timer = setTimeout(() => setSlow(true), 4000);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        registrationCode: form.registrationCode.trim() || undefined,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      clearTimeout(timer);
      setSlow(false);
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="The first account created becomes the admin. Everyone after joins as a member."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="label">Your name</label>
          <input
            id="name"
            className="input"
            value={form.name}
            onChange={set('name')}
            autoComplete="name"
            maxLength={100}
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input
            id="email"
            type="email"
            className="input"
            value={form.email}
            onChange={set('email')}
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input
            id="password"
            type="password"
            className="input"
            value={form.password}
            onChange={set('password')}
            autoComplete="new-password"
            minLength={6}
            required
          />
        </div>
        <div>
          <label htmlFor="code" className="label">Invite code (if your admin gave you one)</label>
          <input
            id="code"
            className="input"
            value={form.registrationCode}
            onChange={set('registrationCode')}
            autoComplete="off"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-out-tint px-3.5 py-2.5 text-sm font-medium text-out">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn-primary w-full py-3 text-base" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
        {slow && (
          <p className="text-center text-sm text-ink-mute" role="status">
            The server is waking up. This can take up to a minute.
          </p>
        )}
      </form>
    </AuthLayout>
  );
}
