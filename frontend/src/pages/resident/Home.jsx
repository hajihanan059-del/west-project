import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { kes } from '../../data';
import { useAuth } from '../../context/AuthContext';
import { Alert, Button, Empty, Loading, PageHeader, RequestCard } from '../../components/ui';

export default function ResidentHome() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    api('/requests')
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
  }, []);

  const active = requests.filter((item) => item.status !== 'completed').length;
  const due = requests.filter((item) => item.paymentStatus !== 'paid').reduce((sum, item) => sum + item.fee, 0);

  return (
    <div>
      <PageHeader
        eyebrow={`Karibu, ${user.name.split(' ')[0]}`}
        title="Your collection requests"
        subtitle={`Requests for ${user.area}. Track each one from pending until the waste is collected.`}
        action={<Link to="/app/requests/new"><Button>Request pickup</Button></Link>}
      />
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {[
          ['Requests', requests.length],
          ['Still open', active],
          ['Amount not yet paid', kes(due)],
        ].map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-sm text-ink/60">{label}</p>
            <p className="mt-1 font-display text-3xl text-leaf-950">{value}</p>
          </div>
        ))}
      </div>
      {error && <Alert>{error}</Alert>}
      {loading ? <Loading /> : null}
      {!loading && requests.length === 0 ? (
        <Empty
          title="No pickups yet"
          body="Request collection for household, shop, or business waste. You will see the fee before you pay."
          action={<Link to="/app/requests/new"><Button>Request pickup</Button></Link>}
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {requests.map((request) => (
            <RequestCard key={request._id} request={request} />
          ))}
        </div>
      )}
    </div>
  );
}
