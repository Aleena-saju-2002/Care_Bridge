import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import '../../pages/user/UserDashboard.css';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80';

const MENU_ITEMS = [
  { to: '/profile', icon: '👤', label: 'My Profile' },
  { to: ROUTES.USER_MEDICAL, icon: '📋', label: 'Medical Fund Request' },
  { to: '/request-blood', icon: '🩸', label: 'Medical Blood Request' },
  { to: '/my-donations', icon: '🎁', label: 'My Blood Donations' },
  { to: ROUTES.USER_MEDICAL_REQUESTS, icon: '⏳', label: 'My Fund Requests' },
  { to: '/patient-updates', icon: '📢', label: 'Patient Updates' },
  { to: '/transaction-history', icon: '💳', label: 'Transaction History' },
] as const;

const linkClass = ({ isActive }: { isActive: boolean }) => `ud-link ${isActive ? 'ud-link--active' : ''}`;

// Navbar + page area shared by every user page (Home, Hospitals, ...)
function UserLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div className="ud-page">
      <header className="ud-navbar">
        <div className="ud-left">
          <Link to={ROUTES.USER_HOME} className="ud-logo">CareBridge</Link>

          <nav className="ud-links">
            <NavLink to={ROUTES.USER_HOME} end className={linkClass}>Home</NavLink>
            <NavLink to={ROUTES.USER_HOSPITALS} className={linkClass}>Hospitals</NavLink>
            <NavLink to={ROUTES.USER_CAMPAIGNS} className={linkClass}>Donate</NavLink>
            <Link to="/about" className="ud-link">About</Link>
          </nav>
        </div>

        <div className="ud-right">
          <button type="button" className="ud-icon-btn" aria-label="Notifications">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span className="ud-badge">0</span>
          </button>

          <div className="ud-profile" ref={menuRef}>
            <button type="button" className="ud-avatar-btn" onClick={() => setMenuOpen((open) => !open)}>
              <img src={user?.avatar ?? DEFAULT_AVATAR} alt={user?.name ?? 'User avatar'} className="ud-avatar" />
              <span className={`ud-arrow ${menuOpen ? 'ud-arrow--open' : ''}`}>▾</span>
            </button>

            {menuOpen && (
              <div className="ud-menu">
                {MENU_ITEMS.map((item) => (
                  <Link key={item.to} to={item.to} className="ud-menu-item" onClick={() => setMenuOpen(false)}>
                    <span className="ud-menu-icon">{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
                <div className="ud-divider" />
                <button type="button" className="ud-menu-item ud-menu-item--danger" onClick={() => void handleLogout()}>
                  <span className="ud-menu-icon">↪</span>
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="ud-content">{children}</main>
    </div>
  );
}

export default UserLayout;