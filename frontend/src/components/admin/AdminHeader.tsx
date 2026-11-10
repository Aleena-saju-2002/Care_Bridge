import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ROUTES } from '../../constants/routes';
import Button from '../common/Button';

function AdminHeader() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  return (
    <header className="admin-header">
      <div>
        <h2>Admin dashboard</h2>
        <p>Manage your CareBridge platform</p>
      </div>

      <Button variant="secondary" size="sm" onClick={() => void handleLogout()}>
        Logout
      </Button>
    </header>
  );
}

export default AdminHeader;