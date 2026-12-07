import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `admin-nav-link ${isActive ? 'admin-nav-link--active' : ''}`;

function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-logo">
        Care<span>Bridge</span>
      </div>

      <p className="admin-sidebar-label">Admin menu</p>

      <nav className="admin-nav">
        <NavLink to={ROUTES.ADMIN_HOME} end className={navClass}>
          <span className="admin-nav-icon">▦</span> Manage users
        </NavLink>
        <NavLink to={ROUTES.ADMIN_HOSPITALS} className={navClass}>
          <span className="admin-nav-icon">🏥</span> Manage hospitals
        </NavLink>
        <NavLink to={ROUTES.ADMIN_MEDICAL_REQUESTS} className={navClass}>
          <span className="admin-nav-icon">🩺</span> Patient management
        </NavLink>
      </nav>

      <div className="admin-sidebar-bottom">
        <p>CareBridge Admin</p>
        <small>Management panel</small>
      </div>
    </aside>
  );
}

export default AdminSidebar;