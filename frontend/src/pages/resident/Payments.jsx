import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { kes, when } from '../../data';
import { Alert, Empty, Loading, PageHeader, PaymentBadge } from '../../components/ui';

export default function ResidentPayments() {
  const [payments, setPayments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    api('/payments')
      .then((data) => {
        if (!ignore) setPayments(data.payments);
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

  return (
    <div>
      <PageHeader
        eyebrow="Payments"
        title="Payment history"
        subtitle="Paid requests include a digital receipt you can open or print."
      />
      {error && <Alert>{error}</Alert>}
      {loading ? <Loading /> : null}
      {!loading && payments.length === 0 ? (
        <Empty title="No payments yet" body="When you pay for a collection with M-Pesa or cash, it will show up here." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-black/5 text-ink/50">
              <tr>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Request</th>
                <th className="px-4 py-3 font-medium">Method</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Amount</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment._id} className="border-b border-black/5 last:border-0">
                  <td className="px-4 py-3">{when(payment.paidAt || payment.createdAt)}</td>
                  <td className="px-4 py-3">
                    <Link className="font-medium text-leaf-800" to={`/app/requests/${payment.request?._id || payment.request}`}>
                      {payment.request?.code || 'Request'}
                    </Link>
                    <p className="text-xs text-ink/50">{payment.request?.wasteName}</p>
                  </td>
                  <td className="px-4 py-3 capitalize">{payment.method}</td>
                  <td className="px-4 py-3"><PaymentBadge status={payment.status} /></td>
                  <td className="px-4 py-3 font-medium">{kes(payment.amount)}</td>
                  <td className="px-4 py-3 text-right">
                    {payment.status === 'paid' && (
                      <Link className="text-leaf-800 underline" to={`/app/receipts/${payment._id}`}>
                        Receipt
                      </Link>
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
