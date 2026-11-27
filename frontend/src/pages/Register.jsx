import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AREAS } from '../data';
import { Alert, Button, Logo } from '../components/ui';

const EMPTY = { name: '', email: '', phone: '', area: 'Garissa Township', password: '', confirm: '' };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function setField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError('');
    if (form.password !== form.confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        phone: form.phone,
        area: form.area,
        password: form.password,
      });
      navigate('/app');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-sand px-4 py-8">
      <div className="mx-auto w-full max-w-lg">
        <Link to="/">
          <Logo />
        </Link>
        <div className="card mt-6 p-6">
          <h1 className="font-display text-4xl text-leaf-950">Create a resident account</h1>
          <p className="mt-2 text-sm text-ink/70">
            Collector accounts are issued by an administrator. Already registered?{' '}
            <Link className="font-medium text-leaf-800 underline" to="/login">Log in</Link>
          </p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && <Alert>{error}</Alert>}
            <label className="block">
              <span className="label">Full name</span>
              <input className="input" name="name" value={form.name} onChange={setField} required />
            </label>
            <label className="block">
              <span className="label">Email</span>
              <input className="input" type="email" name="email" autoComplete="email" value={form.email} onChange={setField} required />
            </label>
            <label className="block">
              <span className="label">Phone</span>
              <input className="input" name="phone" placeholder="0712 345 678" value={form.phone} onChange={setField} required />
            </label>
            <label className="block">
              <span className="label">Area in Garissa</span>
              <select className="input" name="area" value={form.area} onChange={setField}>
                {AREAS.map((area) => (
                  <option key={area}>{area}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label">Password</span>
              <input className="input" type="password" name="password" autoComplete="new-password" value={form.password} onChange={setField} required minLength={6} />
            </label>
            <label className="block">
              <span className="label">Confirm password</span>
              <input className="input" type="password" name="confirm" value={form.confirm} onChange={setField} required minLength={6} />
            </label>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
