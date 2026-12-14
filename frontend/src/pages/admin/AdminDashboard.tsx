import { useState } from 'react';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/admin/AdminLayout';
import UsersTable from '../../components/admin/UsersTable';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/common/ConfirmModal';
import Pagination from '../../components/common/Pagination';
import SearchInput from '../../components/common/SearchInput';
import StatCard from '../../components/common/StatCard';
import { useFetch } from '../../hooks/useFetch';
import { useSearchPaging } from '../../hooks/useSearchPaging';
import { getAdminStats, getAdminUsers, updateUserBlockStatus } from '../../services/admin.service';
import type { AdminUser } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/getErrorMessage';

const PAGE_SIZE = 10;

function AdminDashboard() {
  const { page, setPage, search, setSearch, debouncedSearch } = useSearchPaging();
  const [pendingUser, setPendingUser] = useState<AdminUser | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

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
        <StatCard classPrefix="admin" tone="blue" icon="👥" label="Total users" value={stats.data?.total} />
        <StatCard classPrefix="admin" tone="green" icon="✓" label="Active users" value={stats.data?.active} />
        <StatCard classPrefix="admin" tone="red" icon="⛔" label="Blocked users" value={stats.data?.blocked} />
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
          <SearchInput className="admin-search" placeholder="Search by name or email" value={search} onChange={setSearch} />
          <span className="admin-count">{users.data?.pagination.total ?? 0} result(s)</span>
        </div>

        {/* Show "Loading..." only the first time; later the old list stays visible while loading */}
        <UsersTable users={userList} loading={users.loading && !users.data} onToggleBlock={setPendingUser} />

        <Pagination className="admin-pagination" alwaysShow page={page} totalPages={totalPages}
          disabled={users.loading} onPageChange={setPage} />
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