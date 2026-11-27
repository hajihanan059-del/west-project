import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { kes, when } from '../../data';
import { Alert, Button, Loading, PageHeader, PaymentBadge } from '../../components/ui';

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [filters, setFilters] = useState({ status: '', method: '', from: '', to: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  function load(current = filters) {
    const params = new URLSearchParams();
    Object.entries(current).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    setLoading(true);
    return api(`/payments?${params.toString()}`)
      .then((data) => setPayments(data.payments))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load(filters);
  }, [filters]);

  const paidTotal = payments.filter((payment) => payment.status === 'paid').reduce((sum, payment) => sum + payment.amount, 0);

  return (
    <div>
      <PageHeader
        eyebrow="Finance"
        title="Payments"
        subtitle={`Paid rows in this view total ${kes(paidTotal)}. Confirm cash when a collector has received it.`}
      />
      {error && <div className="mb-3"><Alert>{error}</Alert></div>}
      {message && <div className="mb-3"><Alert type="success">{message}</Alert></div>}
      <div className="mb-4 grid gap-2 md:grid-cols-4">
        <select className="input" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
          <option value="">All statuses</option>
          <option value="pending">Payment pending</option>
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
        </select>
        <select className="input" value={filters.method} onChange={(event) => setFilters({ ...filters, method: event.target.value })}>
          <option value="">M-Pesa and cash</option>
          <option value="mpesa">M-Pesa</option>
          <option value="cash">Cash</option>
        </select>
        <input className="input" type="date" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} />
        <input className="input" type="date" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} />
      </div>
      {loading ? <Loading /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-black/5 text-ink/50">
              <tr>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Resident</th>
                <th className="px-4 py-3 font-medium">Request</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-ink/60">No payments in this range.</td></tr>
              )}
              {payments.map((payment) => (
                <tr key={payment._id} className="border-b border-black/5 last:border-0">
                  <td className="px-4 py-3">{when(payment.paidAt || payment.createdAt)}</td>
                  <td className="px-4 py-3">{payment.resident?.name}</td>
                  <td className="px-4 py-3">
                    <Link className="text-leaf-800" to={`/app/requests/${payment.request?._id}`}>{payment.request?.code}</Link>
                  </td>
                  <td className="px-4 py-3 capitalize">{payment.method}</td>
                  <td className="px-4 py-3"><PaymentBadge status={payment.status} /></td>
                  <td className="px-4 py-3">{kes(payment.amount)}</td>
                  <td className="px-4 py-3 text-right">
                    {payment.status === 'paid' && (
                      <Link className="text-leaf-800 underline" to={`/app/receipts/${payment._id}`}>Receipt</Link>
                    )}
                    {payment.status === 'pending' && payment.method === 'cash' && (
                      <Button
                        variant="secondary"
                        onClick={async () => {
                          setError('');
                          try {
                            const result = await api('/payments/cash/confirm', {
                              method: 'POST',
                              body: { requestId: payment.request?._id },
                            });
                            setMessage(result.message);
                            load(filters);
                          } catch (err) {
                            setError(err.message);
                          }
                        }}
                      >
                        Confirm cash
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
