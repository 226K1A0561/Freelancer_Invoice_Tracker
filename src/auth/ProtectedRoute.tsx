import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

// Wraps private pages. Shows a loading message first, so logged-in users are not
// sent to /login by mistake while the saved session is being read.
export default function ProtectedRoute() {
  const { user, loading } = useAuth();

  if (loading) return <p className="muted" style={{ padding: '2rem' }}>Loading...</p>;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}