import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api';
import { AREAS, kes, plural, prettyPhone } from '../../data';
import { useAuth } from '../../context/AuthContext';
import { Alert, Button, Loading, PageHeader } from '../../components/ui';

export default function NewRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prices, setPrices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  const [wastePriceId, setWastePriceId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [area, setArea] = useState(user.area || 'Garissa Township');
  const [landmark, setLandmark] = useState('');
  const [notes, setNotes] = useState('');
  const [contactPhone, setContactPhone] = useState(prettyPhone(user.phone));
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');

  useEffect(() => {
    let ignore = false;
    api('/prices')
      .then((data) => {
        if (ignore) return;
        setPrices(data.prices);
        if (data.prices[0]) setWastePriceId(data.prices[0]._id);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  const selected = prices.find((price) => price._id === wastePriceId);
  const fee = useMemo(() => (selected ? Math.round(selected.price * quantity) : 0), [selected, quantity]);

  function onPhoto(event) {
    const file = event.target.files?.[0];
    setPhoto(file || null);
    setPreview(file ? URL.createObjectURL(file) : '');
  }

  function useLocation() {
    if (!navigator.geolocation) {
      setError('This browser cannot share your location. Enter the area and a landmark.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toFixed(6));
        setLng(position.coords.longitude.toFixed(6));
        setLocating(false);
      },
      () => {
        setLocating(false);
        setError('Location permission was denied. The area and landmark are enough.');
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  }

  async function onSubmit(event) {
    event.preventDefault();
    setError('');
    if (!photo) {
      setError('Add a photo of the waste.');
      return;
    }
    const form = new FormData();
    form.set('wastePriceId', wastePriceId);
    form.set('quantity', String(quantity));
    form.set('area', area);
    form.set('landmark', landmark);
    form.set('notes', notes);
    form.set('contactPhone', contactPhone);
    if (lat && lng) {
      form.set('lat', lat);
      form.set('lng', lng);
    }
    form.set('photo', photo);
    setBusy(true);
    try {
      const data = await api('/requests', { method: 'POST', form });
      navigate(`/app/requests/${data.request._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loading />;

  return (
    <div>
      <PageHeader
        eyebrow="New request"
        title="Request waste collection"
        subtitle="Choose the waste, show where it is, and review the fee before you pay."
      />
      <form onSubmit={onSubmit} className="grid items-start gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-5">
          {error && <Alert>{error}</Alert>}
          <section className="card p-4">
            <h2 className="font-medium">Waste type</h2>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {prices.map((price) => (
                <button
                  type="button"
                  key={price._id}
                  onClick={() => setWastePriceId(price._id)}
                  className={`rounded-2xl border p-3 text-left ${wastePriceId === price._id ? 'border-leaf-700 bg-leaf-50' : 'border-black/10 bg-white'}`}
                >
                  <span className="block font-medium">{price.name}</span>
                  <span className="mt-1 block text-xs text-ink/60">{price.description}</span>
                  <span className="mt-2 block text-sm font-semibold text-leaf-800">
                    {kes(price.price)} / {price.unit}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="card space-y-4 p-4">
            <label className="block">
              <span className="label">Quantity ({selected ? plural(selected.unit, quantity) : 'units'})</span>
              <input
                className="input"
                type="number"
                min="1"
                max="100"
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value))}
                required
              />
            </label>
            <label className="block">
              <span className="label">Area in Garissa</span>
              <select className="input" value={area} onChange={(event) => setArea(event.target.value)}>
                {AREAS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label">Landmark</span>
              <input
                className="input"
                value={landmark}
                onChange={(event) => setLandmark(event.target.value)}
                placeholder="Example: behind Nomad Hotel, blue gate"
                required
              />
            </label>
            <label className="block">
              <span className="label">Contact phone</span>
              <input className="input" value={contactPhone} onChange={(event) => setContactPhone(event.target.value)} required />
            </label>
            <label className="block">
              <span className="label">Notes for the collector</span>
              <textarea className="input min-h-24" value={notes} onChange={(event) => setNotes(event.target.value)} />
            </label>
            <div>
              <Button type="button" variant="secondary" onClick={useLocation} disabled={locating}>
                {locating ? 'Finding you…' : 'Use my current location'}
              </Button>
              {lat && lng && (
                <p className="mt-2 text-xs text-ink/60">
                  GPS {lat}, {lng}
                </p>
              )}
            </div>
            <label className="block">
              <span className="label">Photo of the waste</span>
              <input className="input" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onPhoto} required />
              {preview && <img src={preview} alt="Selected waste" className="mt-3 h-40 w-full rounded-xl object-cover" />}
            </label>
          </section>
        </div>

        <aside className="card sticky top-4 p-5">
          <p className="text-sm text-ink/60">Collection fee</p>
          <p className="mt-1 font-display text-4xl text-leaf-950">{kes(fee)}</p>
          {selected && (
            <p className="mt-2 text-sm text-ink/70">
              {kes(selected.price)} × {quantity} {plural(selected.unit, quantity)}
            </p>
          )}
          <p className="mt-4 text-sm text-ink/70">
            You can pay with M-Pesa or choose cash after the request is created. The fee is saved with this request.
          </p>
          <Button type="submit" className="mt-5 w-full" disabled={busy || !selected}>
            {busy ? 'Submitting…' : 'Submit request'}
          </Button>
        </aside>
      </form>
    </div>
  );
}
