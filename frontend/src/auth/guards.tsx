import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from './AuthContext';

// These guards only steer the UI. The API enforces the same rules.
export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.hash }} />;
  return <Outlet />;
}

export function RequireAdmin() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return user.role === 'ADMIN' ? <Outlet /> : <Navigate to="/" replace />;
}
