import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeForRole } from '../constants/routes';

// Pages only for logged-out visitors (landing, login, signup, OTP, forgot/reset password).
// A logged-in user who reaches one (for example with the browser Back button) goes to their
// own home instead. "replace" swaps the history entry, so Back does not loop to the login page.
function GuestRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <div className="page-loading">Loading...</div>;
  if (user) {
    // Just logged in after being sent here from a private page: go back to that page
    const from = (location.state as { from?: string } | null)?.from;
    return <Navigate to={from ?? homeForRole(user.role)} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;