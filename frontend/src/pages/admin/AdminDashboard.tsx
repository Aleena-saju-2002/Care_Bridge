import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/admin/AdminLayout';
import UsersTable from '../../components/admin/UsersTable';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/common/ConfirmModal';
import { useFetch } from '../../hooks/useFetch';
import { getAdminStats, getAdminUsers, updateUserBlockStatus } from '../../services/admin.service';
import type { AdminUser } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/getErrorMessage';

const PAGE_SIZE = 10;

function AdminDashboard() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [pendingUser, setPendingUser] = useState<AdminUser | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Wait 400 ms after typing stops, then search (one API call instead of one per key)
  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(id);
  }, [search]);

  // Loads again automatically when the page or the search changes
  const users = useFetch(() => getAdminUsers(page, PAGE_SIZE, debouncedSearch), `${page}|${debouncedSearch}`);
  const stats = useFetch(getAdminStats, 'user-stats');

  const userList = users.data?.data ?? [];
  const totalPages = Math.max(users.data?.pagination.totalPages ?? 1, 1);
  const error = users.error || stats.error;

  const refreshAll = () => {
    users.reload();
    stats.reload();
  };

  const confirmToggleBlock = async () => {
    if (!pendingUser) return;
    setActionLoading(true);
    try {
      const result = await updateUserBlockStatus(pendingUser._id, !pendingUser.isBlocked);
      toast.success(result.message);
      refreshAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPendingUser(null);
      setActionLoading(false);
    }
  };

  const unblocking = pendingUser?.isBlocked ?? false;

  return (
    <AdminLayout>
      <div className="admin-welcome">
        <h1>Manage users</h1>
        <p>View, search and block or unblock users.</p>
      </div>

      <div className="admin-stats">
        <div className="admin-stat">
          <div className="admin-stat-icon admin-stat-icon--blue">👥</div>
          <div><p>Total users</p><h2>{stats.data?.total ?? '—'}</h2></div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-icon admin-stat-icon--green">✓</div>
          <div><p>Active users</p><h2>{stats.data?.active ?? '—'}</h2></div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-icon admin-stat-icon--red">⛔</div>
          <div><p>Blocked users</p><h2>{stats.data?.blocked ?? '—'}</h2></div>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Users</h2>
            <p>All registered accounts</p>
          </div>
          <Button variant="secondary" size="sm" onClick={refreshAll} disabled={users.loading}>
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
          <span className="admin-count">{users.data?.pagination.total ?? 0} result(s)</span>
        </div>

        {/* Show "Loading..." only the first time; later the old list stays visible while loading */}
        <UsersTable users={userList} loading={users.loading && !users.data} onToggleBlock={setPendingUser} />

        <div className="admin-pagination">
          <Button variant="secondary" size="sm" disabled={page <= 1 || users.loading}
            onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span>Page {page} of {totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= totalPages || users.loading}
            onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      </section>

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
    </AdminLayout>
  );
}

export default AdminDashboard;