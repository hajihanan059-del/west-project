import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert, Button, Logo } from '../components/ui';

const DEMOS = [
  { label: 'Administrator', email: 'admin@safisha.co.ke', password: 'Admin@123' },
  { label: 'Collector', email: 'worker@safisha.co.ke', password: 'Worker@123' },
  { label: 'Resident', email: 'amina@safisha.co.ke', password: 'Resident@123' },
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function setField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form);
      navigate('/app');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-leaf-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Logo light />
        <div>
          <p className="font-display text-5xl leading-tight">One platform for pickup, payment, and proof.</p>
          <p className="mt-4 max-w-md text-white/70">
            Residents request. Collectors update the route. Administrators see what was paid today and this month.
          </p>
        </div>
        <p className="text-sm text-white/50">Garissa County</p>
      </div>
      <div className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="font-display text-4xl text-leaf-950">Log in</h1>
          <p className="mt-2 text-sm text-ink/70">
            New resident? <Link className="font-medium text-leaf-800 underline" to="/register">Create an account</Link>
          </p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && <Alert>{error}</Alert>}
            <label className="block">
              <span className="label">Email</span>
              <input className="input" name="email" type="email" autoComplete="username" value={form.email} onChange={setField} required />
            </label>
            <label className="block">
              <span className="label">Password</span>
              <input className="input" name="password" type="password" autoComplete="current-password" value={form.password} onChange={setField} required />
            </label>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? 'Signing in…' : 'Log in'}
            </Button>
          </form>
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/50">Demo accounts</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMOS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  className="rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs"
                  onClick={() => setForm({ email: demo.email, password: demo.password })}
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
