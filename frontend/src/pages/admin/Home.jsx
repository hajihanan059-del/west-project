import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { REQUEST_LABEL, kes, when } from '../../data';
import { Alert, Loading, PageHeader, PaymentBadge, StatusBadge } from '../../components/ui';

export default function AdminHome() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    api('/reports/overview')
      .then((overview) => {
        if (!ignore) setData(overview);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading label="Loading the county overview…" />;

  const max = Math.max(...data.series.map((item) => item.total), 1);

  return (
    <div>
      <PageHeader
        eyebrow="Administrator"
        title="Garissa collection overview"
        subtitle="Requests, collectors, and money received across the service."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Residents', data.residents],
          ['Active collectors', data.workers],
          ['Requests', data.requests],
          ['Revenue this month', kes(data.revenue.month)],
        ].map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-sm text-ink/60">{label}</p>
            <p className="mt-1 font-display text-3xl text-leaf-950">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="card p-4">
          <div className="flex items-end justify-between">
            <h2 className="font-medium">Paid in the last 7 days</h2>
            <p className="text-sm text-ink/60">Today {kes(data.revenue.today)}</p>
          </div>
          <div className="mt-4 flex h-36 items-end gap-2">
            {data.series.map((item) => (
              <div key={item.date} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex h-24 w-full items-end rounded-lg bg-leaf-50">
                  <div className="w-full rounded-lg bg-leaf-700" style={{ height: `${Math.max(6, (item.total / max) * 100)}%` }} />
                </div>
                <span className="text-[10px] text-ink/50">{item.date.slice(5)}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm">All-time revenue {kes(data.revenue.all)}</p>
        </section>

        <section className="card p-4">
          <h2 className="font-medium">Request stages</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {Object.entries(data.byStatus).map(([status, count]) => (
              <li key={status} className="flex items-center justify-between">
                <StatusBadge status={status} />
                <span>{count}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-5 font-medium">Payment</h3>
          <ul className="mt-2 space-y-2 text-sm">
            {Object.entries(data.payment).map(([status, count]) => (
              <li key={status} className="flex items-center justify-between">
                <PaymentBadge status={status} />
                <span>{count}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-ink/70">
            Average rating {data.ratingCount ? data.averageRating.toFixed(1) : '—'} from {data.ratingCount} reviews.
          </p>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="card p-4">
          <h2 className="font-medium">Latest requests</h2>
          <ul className="mt-3 divide-y divide-black/5 text-sm">
            {data.recentRequests.map((request) => (
              <li key={request._id} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <Link className="font-medium text-leaf-800" to={`/app/requests/${request._id}`}>{request.code}</Link>
                  <p className="text-ink/60">{request.wasteName} · {request.area}</p>
                </div>
                <StatusBadge status={request.status} />
              </li>
            ))}
          </ul>
        </section>
        <section className="card p-4">
          <h2 className="font-medium">Latest payments</h2>
          <ul className="mt-3 divide-y divide-black/5 text-sm">
            {data.recentPayments.length === 0 && <li className="py-2 text-ink/60">No paid collections yet.</li>}
            {data.recentPayments.map((payment) => (
              <li key={payment._id} className="flex items-center justify-between gap-3 py-2">
                <div>
                  <p className="font-medium">{payment.resident?.name}</p>
                  <p className="text-ink/60">{payment.request?.code} · {when(payment.paidAt)}</p>
                </div>
                <span>{kes(payment.amount)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-ink/45">Stage names follow the county workflow: {Object.values(REQUEST_LABEL).join(', ')}.</p>
        </section>
      </div>
    </div>
  );
}
