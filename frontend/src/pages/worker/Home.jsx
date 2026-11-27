import { useEffect, useState } from 'react';
import { api } from '../../api';
import { Alert, Empty, Loading, PageHeader, RequestCard } from '../../components/ui';

export default function WorkerHome() {
  const [tab, setTab] = useState('open');
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    api(`/requests?${tab === 'open' ? 'open=1' : 'done=1'}`)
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
  }, [tab]);

  return (
    <div>
      <PageHeader
        eyebrow="Collector"
        title={tab === 'open' ? 'Assigned jobs' : 'Completed tasks'}
        subtitle="Open a job to see the location, call the resident, and update the collection."
      />
      <div className="mb-5 flex gap-2">
        {[
          ['open', 'Open'],
          ['done', 'Completed'],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`rounded-full px-4 py-2 text-sm ${tab === value ? 'bg-leaf-800 text-white' : 'bg-white text-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <Alert>{error}</Alert>}
      {loading ? <Loading /> : null}
      {!loading && requests.length === 0 ? (
        <Empty
          title={tab === 'open' ? 'No open jobs' : 'No completed jobs yet'}
          body={tab === 'open' ? 'When an administrator assigns you a request, it will appear here.' : 'Finished collections will stay in this list.'}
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
