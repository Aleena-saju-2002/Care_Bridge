import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeForRole, ROUTES } from '../constants/routes';

interface ProtectedRouteProps {
  allowedRoles: string[];
}

// Pages only for logged-in accounts with one of the allowed roles
function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <div className="page-loading">Loading...</div>;
  // Remember the page, so after logging in the user comes back to it
  if (!user) return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname + location.search }} />;
  if (!allowedRoles.includes(user.role)) return <Navigate to={homeForRole(user.role)} replace />;

  return <Outlet />;
}

export default ProtectedRoute;