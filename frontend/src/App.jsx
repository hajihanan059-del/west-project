import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Shell from './components/Shell';
import { Loading } from './components/ui';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';
import ResidentHome from './pages/resident/Home';
import NewRequest from './pages/resident/NewRequest';
import ResidentPayments from './pages/resident/Payments';
import WorkerHome from './pages/worker/Home';
import AdminHome from './pages/admin/Home';
import AdminRequests from './pages/admin/Requests';
import AdminPayments from './pages/admin/Payments';
import Prices from './pages/admin/Prices';
import People from './pages/admin/People';
import Reports from './pages/admin/Reports';
import RequestDetail from './pages/RequestDetail';
import Receipt from './pages/Receipt';

function Guest({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (user) return <Navigate to="/app" replace />;
  return children;
}

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

function Role({ roles, children }) {
  const { user } = useAuth();
  if (!roles.includes(user.role)) return <Navigate to="/app" replace />;
  return children;
}

function Home() {
  const { user } = useAuth();
  if (user.role === 'admin') return <AdminHome />;
  if (user.role === 'worker') return <WorkerHome />;
  return <ResidentHome />;
}

function PaymentsRoute() {
  const { user } = useAuth();
  if (user.role === 'admin') return <AdminPayments />;
  if (user.role === 'resident') return <ResidentPayments />;
  return <Navigate to="/app" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Guest><Login /></Guest>} />
      <Route path="/register" element={<Guest><Register /></Guest>} />
      <Route path="/app" element={<Protected><Shell /></Protected>}>
        <Route index element={<Home />} />
        <Route path="requests/new" element={<Role roles={['resident']}><NewRequest /></Role>} />
        <Route path="requests" element={<Role roles={['admin']}><AdminRequests /></Role>} />
        <Route path="requests/:id" element={<RequestDetail />} />
        <Route path="payments" element={<PaymentsRoute />} />
        <Route path="receipts/:id" element={<Receipt />} />
        <Route path="prices" element={<Role roles={['admin']}><Prices /></Role>} />
        <Route path="people" element={<Role roles={['admin']}><People /></Role>} />
        <Route path="reports" element={<Role roles={['admin']}><Reports /></Role>} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
