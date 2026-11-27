import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { kes, prettyPhone, when } from '../data';
import { Alert, Button, Loading } from '../components/ui';

export default function Receipt() {
  const { id } = useParams();
  const [payment, setPayment] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    api(`/payments/${id}`)
      .then((data) => {
        if (!ignore) setPayment(data.payment);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });
    return () => {
      ignore = true;
    };
  }, [id]);

  if (error) return <Alert>{error}</Alert>;
  if (!payment) return <Loading label="Opening receipt…" />;

  const request = payment.request || {};

  return (
    <div>
      <div className="no-print mb-4 flex items-center justify-between">
        <Link to="/app/payments" className="text-sm text-leaf-800 underline">Back to payments</Link>
        <Button type="button" onClick={() => window.print()} disabled={payment.status !== 'paid'}>
          Print receipt
        </Button>
      </div>
      <article className="mx-auto max-w-lg rounded-3xl border border-black/10 bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-leaf-700">Safisha · Garissa</p>
        <h1 className="mt-2 font-display text-4xl text-leaf-950">Payment receipt</h1>
        {payment.status !== 'paid' ? (
          <p className="mt-6 text-sm">This payment is {payment.status}. A receipt is issued after it is confirmed.</p>
        ) : (
          <dl className="mt-6 space-y-3 text-sm">
            <Row label="Receipt" value={payment.receiptNumber} />
            <Row label="Paid" value={when(payment.paidAt)} />
            <Row label="Resident" value={payment.resident?.name} />
            <Row label="Phone" value={prettyPhone(payment.phone || payment.resident?.phone)} />
            <Row label="Request" value={request.code} />
            <Row label="Waste" value={request.wasteName} />
            <Row label="Quantity" value={`${request.quantity} ${request.unit}`} />
            <Row label="Area" value={request.area} />
            <Row label="Method" value={payment.method === 'mpesa' ? 'M-Pesa' : 'Cash'} />
            {payment.mpesaReceipt && <Row label="M-Pesa receipt" value={payment.mpesaReceipt} />}
            <div className="flex items-end justify-between border-t border-dashed border-black/15 pt-4">
              <dt className="text-ink/50">Amount paid</dt>
              <dd className="font-display text-3xl text-leaf-950">{kes(payment.amount)}</dd>
            </div>
          </dl>
        )}
        <p className="mt-8 text-center text-xs text-ink/50">Thank you. Keep this receipt for your records.</p>
      </article>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink/50">{label}</dt>
      <dd className="text-right font-medium">{value || '—'}</dd>
    </div>
  );
}
