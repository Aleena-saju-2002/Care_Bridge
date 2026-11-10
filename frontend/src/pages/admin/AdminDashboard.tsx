import { useCallback, useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import AdminHeader from '../../components/admin/AdminHeader';
import AdminSidebar from '../../components/admin/AdminSidebar';
import UsersTable from '../../components/admin/UsersTable';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/common/ConfirmModal';
import {
  getAdminStats,
  getAdminUsers,
  updateUserBlockStatus,
} from '../../services/admin.service';
import type { AdminUser, UserStats } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './AdminDashboard.css';

const PAGE_SIZE = 10;

function AdminDashboard() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [stats, setStats] = useState<UserStats>({ total: 0, blocked: 0, active: 0 });
  const [totalPages, setTotalPages] = useState(1);
  const [resultCount, setResultCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingUser, setPendingUser] = useState<AdminUser | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(id);
  }, [search]);

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const result = await getAdminUsers(page, PAGE_SIZE, debouncedSearch);
      setUsers(result.data);
      setResultCount(result.pagination.total);
      setTotalPages(Math.max(result.pagination.totalPages, 1));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch]);

  const loadStats = useCallback(async () => {
    try {
      setStats(await getAdminStats());
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const refreshAll = async () => {
    await Promise.all([loadUsers(), loadStats()]);
  };

  const confirmToggleBlock = async () => {
    if (!pendingUser) return;
    setActionLoading(true);
    setError('');
    try {
      const result = await updateUserBlockStatus(pendingUser._id, !pendingUser.isBlocked);
      toast.success(result.message);
      await refreshAll();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPendingUser(null);
      setActionLoading(false);
    }
  };

  const unblocking = pendingUser?.isBlocked ?? false;

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-main">
        <AdminHeader />

        <div className="admin-content">
          <div className="admin-welcome">
            <h1>Manage users</h1>
            <p>View, search and block or unblock users.</p>
          </div>

          <div className="admin-stats">
            <div className="admin-stat">
              <div className="admin-stat-icon admin-stat-icon--blue">👥</div>
              <div><p>Total users</p><h2>{stats.total}</h2></div>
            </div>
            <div className="admin-stat">
              <div className="admin-stat-icon admin-stat-icon--green">✓</div>
              <div><p>Active users</p><h2>{stats.active}</h2></div>
            </div>
            <div className="admin-stat">
              <div className="admin-stat-icon admin-stat-icon--red">⛔</div>
              <div><p>Blocked users</p><h2>{stats.blocked}</h2></div>
            </div>
          </div>

          <section className="admin-panel">
            <div className="admin-panel-head">
              <div>
                <h2>Users</h2>
                <p>All registered accounts</p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => void refreshAll()} disabled={loading}>
                ↻ Refresh
              </Button>
            </div>

            {error && <div className="cb-alert admin-error">{error}</div>}

            <div className="admin-toolbar">
              <input
                className="admin-search"
                type="search"
                placeholder="Search by name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span className="admin-count">{resultCount} result(s)</span>
            </div>

            <UsersTable users={users} loading={loading} onToggleBlock={setPendingUser} />

            <div className="admin-pagination">
              <Button variant="secondary" size="sm" disabled={page <= 1 || loading}
                onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <span>Page {page} of {totalPages}</span>
              <Button variant="secondary" size="sm" disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </section>
        </div>
      </div>

      <ConfirmModal
        isOpen={pendingUser !== null}
        title={unblocking ? 'Unblock this user?' : 'Block this user?'}
        message={`${unblocking ? 'Unblock' : 'Block'} ${pendingUser?.name ?? ''}? ${
          unblocking ? 'They will be able to log in again.' : 'They will not be able to log in.'
        }`}
        confirmText={unblocking ? 'Unblock' : 'Block'}
        danger={!unblocking}
        loading={actionLoading}
        onConfirm={() => void confirmToggleBlock()}
        onCancel={() => setPendingUser(null)}
      />
    </div>
  );
}

export default AdminDashboard;