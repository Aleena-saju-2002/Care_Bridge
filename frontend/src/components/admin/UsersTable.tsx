import type { AdminUser } from '../../services/admin.service';
import Button from '../common/Button';

interface UsersTableProps {
  users: AdminUser[];
  loading: boolean;
  onToggleBlock: (user: AdminUser) => void;
}

function UsersTable({ users, loading, onToggleBlock }: UsersTableProps) {
  if (loading) return <div className="admin-message">Loading users...</div>;
  if (users.length === 0) return <div className="admin-message">No users found.</div>;

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Email</th>
            <th>Role</th>
            <th>Verification</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>
                <div className="admin-user">
                  <div className="admin-avatar">{user.name?.charAt(0).toUpperCase() || 'U'}</div>
                  <span>{user.name}</span>
                </div>
              </td>
              <td>{user.email}</td>
              <td><span className="cb-badge">{user.role}</span></td>
              <td>
                <span className={`cb-badge ${user.isVerified ? 'cb-badge--success' : 'cb-badge--warning'}`}>
                  {user.isVerified ? 'Verified' : 'Pending'}
                </span>
              </td>
              <td>
                <span className={`cb-badge ${user.isBlocked ? 'cb-badge--danger' : 'cb-badge--success'}`}>
                  {user.isBlocked ? 'Blocked' : 'Active'}
                </span>
              </td>
              <td>
                {user.role === 'admin' ? (
                  <span className="admin-protected">Protected</span>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant={user.isBlocked ? 'secondary' : 'danger'}
                    onClick={() => onToggleBlock(user)}
                  >
                    {user.isBlocked ? 'Unblock' : 'Block'}
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default UsersTable;