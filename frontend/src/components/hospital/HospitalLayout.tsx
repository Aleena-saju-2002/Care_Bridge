import type { ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import Button from '../common/Button';
import './HospitalLayout.css';

const linkClass = ({ isActive }: { isActive: boolean }) => `hl-link ${isActive ? 'hl-link--active' : ''}`;

// Top bar + page area for every hospital page
export default function HospitalLayout({ children }: { children: ReactNode }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <div className="hl-page">
      <header className="hl-navbar">
        <div className="hl-left">
          <span className="hl-logo">Care<span>Bridge</span> <small>Hospital</small></span>
          <nav className="hl-links">
            <NavLink to={ROUTES.HOSPITAL_HOME} end className={linkClass}>Dashboard</NavLink>
            <NavLink to={ROUTES.HOSPITAL_MEDICAL_REQUESTS} className={linkClass}>Medical requests</NavLink>
          </nav>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void handleLogout()}>Logout</Button>
      </header>
      <main className="hl-content">{children}</main>
    </div>
  );
}