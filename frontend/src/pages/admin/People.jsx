import { useEffect, useState } from 'react';
import { api } from '../../api';
import { AREAS, ROLE_LABEL, prettyPhone } from '../../data';
import { Alert, Button, Loading, PageHeader } from '../../components/ui';

const EMPTY = { name: '', email: '', phone: '', area: 'Garissa Township', role: 'worker', password: '' };

export default function People() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('all');
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  function load() {
    return api('/users')
      .then((data) => setUsers(data.users))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const visible = users.filter((person) => (role === 'all' ? true : person.role === role));

  async function createUser(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await api('/users', { method: 'POST', body: form });
      setMessage(result.message);
      setForm(EMPTY);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(person) {
    setError('');
    try {
      await api(`/users/${person._id}`, { method: 'PATCH', body: { active: !person.active } });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="People"
        title="Residents and collectors"
        subtitle="Residents can also register themselves. Create collector accounts here and disable accounts that should not sign in."
      />
      {error && <div className="mb-3"><Alert>{error}</Alert></div>}
      {message && <div className="mb-3"><Alert type="success">{message}</Alert></div>}
      <form onSubmit={createUser} className="card mb-5 grid gap-3 p-4 md:grid-cols-3">
        <input className="input" placeholder="Full name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
        <input className="input" placeholder="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required />
        <select className="input" value={form.area} onChange={(event) => setForm({ ...form, area: event.target.value })}>
          {AREAS.map((area) => <option key={area}>{area}</option>)}
        </select>
        <select className="input" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
          <option value="worker">Collector</option>
          <option value="resident">Resident</option>
        </select>
        <input className="input" type="text" placeholder="Temporary password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength={6} />
        <Button type="submit" disabled={busy}>Create account</Button>
      </form>
      <div className="mb-3 flex gap-2">
        {[
          ['all', 'Everyone'],
          ['resident', 'Residents'],
          ['worker', 'Collectors'],
          ['admin', 'Administrators'],
        ].map(([value, label]) => (
          <button key={value} type="button" onClick={() => setRole(value)} className={`rounded-full px-3 py-1.5 text-sm ${role === value ? 'bg-leaf-800 text-white' : 'bg-white'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-black/5 text-ink/50">
            <tr>
              <th className="px-4 py-3 font-medium">Name</th>
              <th className="px-4 py-3 font-medium">Contact</th>
              <th className="px-4 py-3 font-medium">Role</th>
              <th className="px-4 py-3 font-medium">Area</th>
              <th className="px-4 py-3 font-medium" />
            </tr>
          </thead>
          <tbody>
            {visible.map((person) => (
              <tr key={person._id} className="border-b border-black/5 last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{person.name}</p>
                  <p className="text-xs text-ink/45">{person.active ? 'Active' : 'Disabled'}</p>
                </td>
                <td className="px-4 py-3">
                  <p>{person.email}</p>
                  <p className="text-ink/60">{prettyPhone(person.phone)}</p>
                </td>
                <td className="px-4 py-3">{ROLE_LABEL[person.role]}</td>
                <td className="px-4 py-3">{person.area}</td>
                <td className="px-4 py-3 text-right">
                  {person.role !== 'admin' && (
                    <Button type="button" variant="secondary" onClick={() => toggle(person)}>
                      {person.active ? 'Disable' : 'Enable'}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
