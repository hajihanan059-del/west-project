import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { AREAS, PAYMENT_LABEL, REQUEST_LABEL, REQUEST_STATUSES, kes } from '../../data';
import { Alert, Loading, PageHeader, PaymentBadge, StatusBadge } from '../../components/ui';

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [filters, setFilters] = useState({ q: '', status: '', paymentStatus: '', area: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    let ignore = false;
    setLoading(true);
    api(`/requests?${params.toString()}`)
      .then((data) => {
        if (!ignore) setRequests(data.requests);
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
  }, [filters]);

  function setFilter(event) {
    setFilters((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <div>
      <PageHeader
        eyebrow="Operations"
        title="All collection requests"
        subtitle="Search, filter unpaid work, and open a request to assign a collector."
      />
      <div className="mb-4 grid gap-2 md:grid-cols-4">
        <input className="input" name="q" value={filters.q} onChange={setFilter} placeholder="Code, area, or waste" />
        <select className="input" name="status" value={filters.status} onChange={setFilter}>
          <option value="">All stages</option>
          {REQUEST_STATUSES.map((status) => (
            <option key={status} value={status}>{REQUEST_LABEL[status]}</option>
          ))}
        </select>
        <select className="input" name="paymentStatus" value={filters.paymentStatus} onChange={setFilter}>
          <option value="">All payments</option>
          {Object.entries(PAYMENT_LABEL).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select className="input" name="area" value={filters.area} onChange={setFilter}>
          <option value="">All areas</option>
          {AREAS.map((area) => (
            <option key={area}>{area}</option>
          ))}
        </select>
      </div>
      {error && <Alert>{error}</Alert>}
      {loading ? <Loading /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-black/5 text-ink/50">
              <tr>
                <th className="px-4 py-3 font-medium">Request</th>
                <th className="px-4 py-3 font-medium">Resident</th>
                <th className="px-4 py-3 font-medium">Collector</th>
                <th className="px-4 py-3 font-medium">Stage</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Fee</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 && (
                <tr><td className="px-4 py-8 text-ink/60" colSpan={6}>No requests match these filters.</td></tr>
              )}
              {requests.map((request) => (
                <tr key={request._id} className="border-b border-black/5 last:border-0">
                  <td className="px-4 py-3">
                    <Link className="font-medium text-leaf-800" to={`/app/requests/${request._id}`}>{request.code}</Link>
                    <p className="text-xs text-ink/50">{request.wasteName} · {request.area}</p>
                  </td>
                  <td className="px-4 py-3">{request.resident?.name}</td>
                  <td className="px-4 py-3">{request.worker?.name || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={request.status} /></td>
                  <td className="px-4 py-3"><PaymentBadge status={request.paymentStatus} /></td>
                  <td className="px-4 py-3">{kes(request.fee)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
