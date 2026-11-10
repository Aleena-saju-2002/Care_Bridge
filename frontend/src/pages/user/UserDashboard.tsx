import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import './UserDashboard.css';

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80';

const MENU_ITEMS = [
  { to: '/profile', icon: '👤', label: 'My Profile' },
  { to: '/request-fund', icon: '📋', label: 'Medical Fund Request' },
  { to: '/request-blood', icon: '🩸', label: 'Medical Blood Request' },
  { to: '/my-donations', icon: '🎁', label: 'My Blood Donations' },
  { to: '/my-requests', icon: '⏳', label: 'My Fund Requests' },
  { to: '/patient-updates', icon: '📢', label: 'Patient Updates' },
  { to: '/transaction-history', icon: '💳', label: 'Transaction History' },
] as const;

function UserDashboard() {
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
            <Link to={ROUTES.USER_HOME} className="ud-link ud-link--active">Home</Link>
            <Link to="/hospitals" className="ud-link">Hospitals</Link>
            <Link to="/donate" className="ud-link">Donate</Link>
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

      <main className="ud-content">
        <section className="ud-hero">
          <div>
            <span className="ud-tag">TRUSTED MEDICAL CROWDFUNDING</span>
            <h1>
              Together we can <span>save lives.</span>
            </h1>
            <p>
              Join a compassionate community dedicated to providing urgent financial relief for
              verified medical treatments. Secure, transparent, and direct to hospitals.
            </p>
            <div className="ud-hero-buttons">
              <button type="button" className="cb-btn cb-btn-primary">Donate now ♡</button>
              <button type="button" className="cb-btn cb-btn-secondary">Explore hospitals</button>
            </div>
            <div className="ud-features">
              <span>✓ Verified hospitals</span>
              <span>🔒 Secure donations</span>
              <span>🌐 100% transparent</span>
            </div>
          </div>

          <div className="ud-hero-visual" aria-hidden="true">
            <div>
              <h3>CAREBRIDGE</h3>
              <p>SUPPORTING HEALTHCARE TOGETHER</p>
            </div>
          </div>
        </section>

        <section className="ud-section">
          <div className="ud-section-header">
            <div>
              <h2>🚨 Emergency cases</h2>
              <p>
                These patients require immediate medical intervention. Your timely support can make
                a critical difference today.
              </p>
            </div>
            <Link to="/all-cases">View all cases →</Link>
          </div>
          <div className="ud-empty">No emergency cases to show yet.</div>
        </section>
      </main>
    </div>
  );
}

export default UserDashboard;