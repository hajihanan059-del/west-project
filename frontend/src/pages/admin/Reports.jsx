import { useEffect, useState } from 'react';
import { api, downloadCsv } from '../../api';
import { kes } from '../../data';
import { Alert, Button, Loading, PageHeader } from '../../components/ui';

function monthStart() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${now.getFullYear()}-${month}-01`;
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function Reports() {
  const [from, setFrom] = useState(monthStart());
  const [to, setTo] = useState(today());
  const [group, setGroup] = useState('day');
  const [payments, setPayments] = useState(null);
  const [collections, setCollections] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    Promise.all([
      api(`/reports/payments?group=${group}&from=${from}&to=${to}`),
      api(`/reports/collections?from=${from}&to=${to}`),
    ])
      .then(([paymentReport, collectionReport]) => {
        if (ignore) return;
        setPayments(paymentReport);
        setCollections(collectionReport);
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
  }, [from, to, group]);

  const maxPay = Math.max(...(payments?.groups.map((row) => row.total) || [1]), 1);
  const query = `from=${from}&to=${to}`;

  return (
    <div>
      <PageHeader
        eyebrow="Reports"
        title="Collections and revenue"
        subtitle="Daily and monthly payment totals, plus where collection requests are coming from."
        action={
          <div className="no-print flex flex-wrap gap-2">
            <Button type="button" variant="secondary" onClick={() => window.print()}>Print</Button>
            <Button type="button" variant="secondary" onClick={() => downloadCsv(`/reports/export?type=payments&${query}`, 'safisha-payments.csv').catch((err) => setError(err.message))}>
              Payments CSV
            </Button>
            <Button type="button" variant="secondary" onClick={() => downloadCsv(`/reports/export?type=collections&${query}`, 'safisha-collections.csv').catch((err) => setError(err.message))}>
              Collections CSV
            </Button>
          </div>
        }
      />
      <div className="no-print mb-4 flex flex-wrap gap-2">
        <input className="input w-auto" type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        <input className="input w-auto" type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        <button type="button" className={`rounded-xl px-3 text-sm ${group === 'day' ? 'bg-leaf-800 text-white' : 'bg-white'}`} onClick={() => setGroup('day')}>Daily</button>
        <button type="button" className={`rounded-xl px-3 text-sm ${group === 'month' ? 'bg-leaf-800 text-white' : 'bg-white'}`} onClick={() => setGroup('month')}>Monthly</button>
      </div>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      {loading || !payments || !collections ? <Loading label="Generating report…" /> : (
        <div className="space-y-5">
          <section className="card p-5">
            <p className="text-sm text-ink/60">Paid between {from} and {to}</p>
            <p className="font-display text-4xl text-leaf-950">{kes(payments.total)}</p>
            <div className="mt-3 flex gap-4 text-sm">
              {payments.methods.map((method) => (
                <span key={method.method} className="capitalize">{method.method}: {kes(method.total)} ({method.count})</span>
              ))}
            </div>
            <div className="mt-5 space-y-2">
              {payments.groups.length === 0 && <p className="text-sm text-ink/60">No paid collections in this range.</p>}
              {payments.groups.map((row) => (
                <div key={row.label}>
                  <div className="flex justify-between text-sm">
                    <span>{row.label}</span>
                    <span>{kes(row.total)} · {row.count}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-leaf-50">
                    <div className="h-2 rounded-full bg-leaf-700" style={{ width: `${(row.total / maxPay) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
          <div className="grid gap-5 lg:grid-cols-2">
            <section className="card p-5">
              <h2 className="font-medium">By waste type</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {collections.byWaste.map((row) => (
                  <li key={row.name} className="flex justify-between gap-3">
                    <span>{row.name}</span>
                    <span>{row.count} · {kes(row.fees)}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="card p-5">
              <h2 className="font-medium">By area</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {collections.byArea.map((row) => (
                  <li key={row.area} className="flex justify-between"><span>{row.area}</span><span>{row.count}</span></li>
                ))}
              </ul>
              <h2 className="mt-5 font-medium">By stage</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {collections.byStatus.map((row) => (
                  <li key={row.status} className="flex justify-between"><span>{row.label}</span><span>{row.count}</span></li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
