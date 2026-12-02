import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import type { Role } from '../mock/types';

interface Props {
  /** If set, only users with this role may enter. */
  role?: Role;
}

/**
 * Guards routes:
 * - no user → /login
 * - wrong role → / (simple, easy to explain)
 * Shows a loading state while the session is being restored.
 */
export function ProtectedRoute({ role }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-500 dark:text-gray-400">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
