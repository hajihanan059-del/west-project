import { useEffect, useState } from 'react';
import { api } from '../../api';
import { kes } from '../../data';
import { Alert, Button, Loading, PageHeader } from '../../components/ui';

const EMPTY = { name: '', description: '', unit: 'bag', price: '', active: true };

export default function Prices() {
  const [prices, setPrices] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  function load() {
    return api('/prices?all=1')
      .then((data) => setPrices(data.prices))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  async function createPrice(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/prices', { method: 'POST', body: form });
      setForm(EMPTY);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api(`/prices/${editing._id}`, { method: 'PUT', body: editing });
      setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function toggle(price) {
    setError('');
    try {
      await api(`/prices/${price._id}`, {
        method: 'PUT',
        body: { ...price, active: !price.active },
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="Pricing"
        title="Collection prices"
        subtitle="Residents see active prices when they request a pickup. Changing a price does not rewrite old requests."
      />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      <form onSubmit={createPrice} className="card mb-5 grid gap-3 p-4 md:grid-cols-5">
        <input className="input" placeholder="Waste type" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        <input className="input" placeholder="Unit" value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} required />
        <input className="input" type="number" min="1" placeholder="Price (KES)" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
        <input className="input md:col-span-1" placeholder="Short description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        <Button type="submit" disabled={busy}>Add price</Button>
      </form>
      <div className="space-y-3">
        {prices.map((price) => (
          <article key={price._id} className="card p-4">
            {editing?._id === price._id ? (
              <form onSubmit={saveEdit} className="grid gap-3 md:grid-cols-4">
                <input className="input" value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} />
                <input className="input" value={editing.unit} onChange={(event) => setEditing({ ...editing, unit: event.target.value })} />
                <input className="input" type="number" value={editing.price} onChange={(event) => setEditing({ ...editing, price: Number(event.target.value) })} />
                <input className="input" value={editing.description || ''} onChange={(event) => setEditing({ ...editing, description: event.target.value })} />
                <div className="flex gap-2 md:col-span-4">
                  <Button type="submit" disabled={busy}>Save</Button>
                  <Button type="button" variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{price.name} <span className="text-ink/40">{price.active ? '' : '· hidden'}</span></p>
                  <p className="text-sm text-ink/60">{price.description}</p>
                </div>
                <div className="flex items-center gap-3">
                  <p className="font-display text-2xl">{kes(price.price)} <span className="text-sm text-ink/50">/ {price.unit}</span></p>
                  <Button type="button" variant="secondary" onClick={() => setEditing(price)}>Edit</Button>
                  <Button type="button" variant="ghost" onClick={() => toggle(price)}>{price.active ? 'Hide' : 'Show'}</Button>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
