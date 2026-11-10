import { NavLink } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-logo">
        Care<span>Bridge</span>
      </div>

      <p className="admin-sidebar-label">Admin menu</p>

      <nav className="admin-nav">
        <NavLink
          to={ROUTES.ADMIN_HOME}
          end
          className={({ isActive }) => `admin-nav-link ${isActive ? 'admin-nav-link--active' : ''}`}
        >
          <span className="admin-nav-icon">▦</span> Manage users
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