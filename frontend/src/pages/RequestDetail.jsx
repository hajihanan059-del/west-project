import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { REQUEST_LABEL, REQUEST_STATUSES, kes, mapsUrl, plural, prettyPhone, when } from '../data';
import { Alert, Button, Loading, PageHeader, PaymentBadge, Stars, StatusBadge } from '../components/ui';

const NEXT = {
  assigned: { status: 'on_the_way', label: 'I am on the way' },
  on_the_way: { status: 'collected', label: 'Mark waste collected' },
  collected: { status: 'completed', label: 'Mark completed' },
};

export default function RequestDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [request, setRequest] = useState(null);
  const [payments, setPayments] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [workerId, setWorkerId] = useState('');
  const [adminStatus, setAdminStatus] = useState('assigned');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [demoId, setDemoId] = useState('');
  const [score, setScore] = useState(5);
  const [comment, setComment] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let ignore = false;
    api(`/requests/${id}`)
      .then((data) => {
        if (ignore) return;
        setRequest(data.request);
        setPayments(data.payments);
        setAdminStatus(data.request.status === 'pending' ? 'assigned' : data.request.status);
        if (!phone) setPhone(prettyPhone(data.request.contactPhone));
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
  }, [id, tick]);

  useEffect(() => {
    if (user.role !== 'admin') return undefined;
    api('/users?role=worker&active=1')
      .then((data) => {
        setWorkers(data.users);
        if (data.users[0]) setWorkerId(data.users[0]._id);
      })
      .catch(() => {});
    return undefined;
  }, [user.role]);

  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 5000);
    return () => clearInterval(timer);
  }, [id]);

  async function run(action) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await action();
      if (result?.message) setMessage(result.message);
      if (result?.demo) setDemoId(result.payment._id);
      setTick((value) => value + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loading />;
  if (!request) return <Alert>{error || 'Request not found.'}</Alert>;

  const step = ['pending', 'assigned', 'on_the_way', 'collected', 'completed'].indexOf(request.status);
  const next = NEXT[request.status];
  const paid = request.paymentStatus === 'paid';
  const paidPayment = payments.find((payment) => payment.status === 'paid');

  return (
    <div>
      <PageHeader
        eyebrow={request.code}
        title={request.wasteName}
        subtitle={`${request.quantity} ${plural(request.unit, request.quantity)} · ${request.area}`}
        action={
          <div className="flex gap-2">
            <StatusBadge status={request.status} />
            <PaymentBadge status={request.paymentStatus} />
          </div>
        }
      />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {message && <div className="mb-4"><Alert type="success">{message}</Alert></div>}

      <ol className="mb-6 grid gap-2 sm:grid-cols-5">
        {['pending', 'assigned', 'on_the_way', 'collected', 'completed'].map((status, index) => (
          <li key={status} className={`rounded-2xl px-3 py-3 text-sm ${index <= step ? 'bg-leaf-800 text-white' : 'bg-white text-ink/45'}`}>
            <span className="block text-xs opacity-70">0{index + 1}</span>
            {REQUEST_LABEL[status]}
          </li>
        ))}
      </ol>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <section className="card overflow-hidden">
            <img src={request.photo} alt="Waste submitted with this request" className="h-64 w-full object-cover" />
            <div className="space-y-2 p-4 text-sm">
              <p><span className="text-ink/50">Landmark. </span>{request.landmark}</p>
              {request.notes && <p><span className="text-ink/50">Notes. </span>{request.notes}</p>}
              <p><span className="text-ink/50">Resident. </span>{request.resident?.name}</p>
              <p><span className="text-ink/50">Phone. </span>{prettyPhone(request.contactPhone)}</p>
              {request.worker && <p><span className="text-ink/50">Collector. </span>{request.worker.name} · {prettyPhone(request.worker.phone)}</p>}
              <a className="inline-block font-medium text-leaf-800 underline" href={mapsUrl(request)} target="_blank" rel="noreferrer">
                Open location in Maps
              </a>
              {(user.role === 'worker' || user.role === 'admin') && (
                <div className="flex gap-3 pt-2">
                  <a className="rounded-xl bg-leaf-800 px-3 py-2 text-white" href={`tel:+${request.contactPhone}`}>Call resident</a>
                  <a className="rounded-xl border border-black/10 px-3 py-2" href={`sms:+${request.contactPhone}?body=${encodeURIComponent(`Hello, this is Safisha. I am contacting you about waste collection ${request.code}.`)}`}>
                    Text resident
                  </a>
                </div>
              )}
            </div>
          </section>

          <section className="card p-4">
            <h2 className="font-medium">Tracking</h2>
            <ol className="mt-3 space-y-3">
              {request.timeline.map((event, index) => (
                <li key={`${event.at}-${index}`} className="border-l-2 border-leaf-700 pl-3">
                  <p className="text-sm font-medium">{REQUEST_LABEL[event.status] || event.status}</p>
                  <p className="text-sm text-ink/70">{event.note}</p>
                  <p className="text-xs text-ink/45">{when(event.at)} · {event.byName}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-5">
          <section className="card p-4">
            <p className="text-sm text-ink/60">Fee</p>
            <p className="font-display text-4xl text-leaf-950">{kes(request.fee)}</p>
            <p className="text-sm text-ink/60">{kes(request.unitPrice)} × {request.quantity}</p>
            {paid && paidPayment && (
              <Link className="mt-3 inline-block text-sm font-medium text-leaf-800 underline" to={`/app/receipts/${paidPayment._id}`}>
                View receipt {paidPayment.receiptNumber}
              </Link>
            )}

            {user.role === 'resident' && !paid && (
              <div className="mt-4 space-y-3">
                <label className="block">
                  <span className="label">M-Pesa phone</span>
                  <input className="input" value={phone} onChange={(event) => setPhone(event.target.value)} />
                </label>
                <Button
                  className="w-full"
                  disabled={busy}
                  onClick={() => run(() => api('/payments/mpesa', { method: 'POST', body: { requestId: request._id, phone } }))}
                >
                  Pay with M-Pesa
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  disabled={busy}
                  onClick={() => run(() => api('/payments/cash', { method: 'POST', body: { requestId: request._id } }))}
                >
                  I will pay cash
                </Button>
                {demoId && (
                  <div className="rounded-2xl bg-sand p-3">
                    <p className="text-sm font-medium">Simulated M-Pesa prompt</p>
                    <p className="mt-1 text-xs text-ink/70">
                      Daraja keys are not configured. Enter any 4-digit PIN to record a successful demo payment of {kes(request.fee)}.
                    </p>
                    <input className="input mt-2" inputMode="numeric" maxLength={4} value={pin} onChange={(event) => setPin(event.target.value)} placeholder="PIN" />
                    <Button
                      className="mt-2 w-full"
                      variant="gold"
                      disabled={busy}
                      onClick={() => run(async () => {
                        const result = await api(`/payments/mpesa/${demoId}/demo`, { method: 'POST', body: { pin } });
                        setDemoId('');
                        setPin('');
                        return result;
                      })}
                    >
                      Confirm demo payment
                    </Button>
                  </div>
                )}
              </div>
            )}

            {(user.role === 'worker' || user.role === 'admin') && !paid && (
              <Button
                className="mt-4 w-full"
                variant="secondary"
                disabled={busy}
                onClick={() => run(() => api('/payments/cash/confirm', { method: 'POST', body: { requestId: request._id } }))}
              >
                Confirm cash received
              </Button>
            )}
          </section>

          {user.role === 'worker' && next && (
            <section className="card p-4">
              <h2 className="font-medium">Update progress</h2>
              <p className="mt-1 text-sm text-ink/70">Next stage: {REQUEST_LABEL[next.status]}</p>
              <Button
                className="mt-3 w-full"
                disabled={busy}
                onClick={() => run(() => api(`/requests/${request._id}/status`, { method: 'PATCH', body: { status: next.status } }))}
              >
                {next.label}
              </Button>
            </section>
          )}

          {user.role === 'admin' && (
            <section className="card space-y-3 p-4">
              <h2 className="font-medium">Assign and manage</h2>
              <label className="block">
                <span className="label">Collector</span>
                <select className="input" value={workerId} onChange={(event) => setWorkerId(event.target.value)}>
                  {workers.length === 0 && <option value="">No active collectors</option>}
                  {workers.map((worker) => (
                    <option key={worker._id} value={worker._id}>{worker.name} · {worker.area}</option>
                  ))}
                </select>
              </label>
              <Button
                className="w-full"
                disabled={busy || !workerId}
                onClick={() => run(() => api(`/requests/${request._id}/assign`, { method: 'PATCH', body: { workerId } }))}
              >
                Assign collector
              </Button>
              <label className="block">
                <span className="label">Set status</span>
                <select className="input" value={adminStatus} onChange={(event) => setAdminStatus(event.target.value)}>
                  {REQUEST_STATUSES.map((status) => (
                    <option key={status} value={status}>{REQUEST_LABEL[status]}</option>
                  ))}
                </select>
              </label>
              <Button
                variant="secondary"
                className="w-full"
                disabled={busy}
                onClick={() => run(() => api(`/requests/${request._id}/status`, { method: 'PATCH', body: { status: adminStatus } }))}
              >
                Save status
              </Button>
            </section>
          )}

          {user.role === 'resident' && request.status === 'completed' && (
            <section className="card p-4">
              <h2 className="font-medium">Rate this collection</h2>
              {request.rating?.score ? (
                <div className="mt-2">
                  <Stars value={request.rating.score} />
                  {request.rating.comment && <p className="mt-2 text-sm text-ink/70">{request.rating.comment}</p>}
                </div>
              ) : (
                <form
                  className="mt-2 space-y-3"
                  onSubmit={(event) => {
                    event.preventDefault();
                    run(() => api(`/requests/${request._id}/rating`, { method: 'POST', body: { score, comment } }));
                  }}
                >
                  <Stars value={score} onChange={setScore} />
                  <textarea className="input min-h-20" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Optional comment" />
                  <Button type="submit" disabled={busy}>Submit rating</Button>
                </form>
              )}
            </section>
          )}

          {request.rating?.score && user.role !== 'resident' && (
            <section className="card p-4">
              <h2 className="font-medium">Resident rating</h2>
              <Stars value={request.rating.score} />
              {request.rating.comment && <p className="mt-2 text-sm">{request.rating.comment}</p>}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
