import { useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/common/Button';
import ListStatus from '../../components/common/ListStatus';
import Pagination from '../../components/common/Pagination';
import SearchInput from '../../components/common/SearchInput';
import StatCard from '../../components/common/StatCard';
import Tabs from '../../components/common/Tabs';
import type { TabItem } from '../../components/common/Tabs';
import { useFetch } from '../../hooks/useFetch';
import { useSearchPaging } from '../../hooks/useSearchPaging';
import { adminHospitalDetailsPath } from '../../constants/routes';
import { scoreBadge, STATUS_BADGE } from '../../constants/hospitalStatus';
import { getAdminHospitals, getHospitalStats } from '../../services/admin.service';
import type { HospitalStatus } from '../../services/admin.service';
import { formatDate } from '../../utils/format';
import './AdminHospitals.css';

const PAGE_SIZE = 10;

type Tab = HospitalStatus | 'all';
const TABS: TabItem<Tab>[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
];

// Admin: list of hospital registration requests
function AdminHospitals() {
  const [tab, setTab] = useState<Tab>('pending');
  const { page, setPage, search, setSearch, debouncedSearch } = useSearchPaging();

  const status = tab === 'all' ? undefined : tab;
  const hospitals = useFetch(
    () => getAdminHospitals(page, PAGE_SIZE, debouncedSearch, status),
    `${page}|${debouncedSearch}|${tab}`,
  );
  const stats = useFetch(getHospitalStats, 'hospital-stats');

  const list = hospitals.data?.data ?? [];
  const totalPages = Math.max(hospitals.data?.pagination.totalPages ?? 1, 1);

  const changeTab = (value: Tab) => {
    setTab(value);
    setPage(1);
  };

  return (
    <AdminLayout>
      <div className="admin-welcome">
        <h1>Manage hospitals</h1>
        <p>Review hospital registrations, check their documents, then approve or reject them.</p>
      </div>

      <div className="admin-stats admin-stats--4">
        <StatCard classPrefix="admin" tone="amber" icon="⏳" label="Pending" value={stats.data?.pending} />
        <StatCard classPrefix="admin" tone="green" icon="✓" label="Approved" value={stats.data?.approved} />
        <StatCard classPrefix="admin" tone="red" icon="✕" label="Rejected" value={stats.data?.rejected} />
        <StatCard classPrefix="admin" tone="blue" icon="⛔" label="Blocked" value={stats.data?.blocked} />
      </div>

      <section className="admin-panel">
        <div className="admin-panel-head">
          <div>
            <h2>Hospitals</h2>
            <p>{stats.data?.total ?? 0} registered in total</p>
          </div>
          <Button variant="secondary" size="sm" disabled={hospitals.loading}
            onClick={() => { hospitals.reload(); stats.reload(); }}>
            ↻ Refresh
          </Button>
        </div>

        <div className="admin-toolbar">
          <Tabs classPrefix="admin" tabs={TABS} value={tab} onChange={changeTab} />
          <SearchInput className="admin-search" placeholder="Search name, email or reg. number"
            value={search} onChange={setSearch} />
        </div>

        <ListStatus
          className="admin-message"
          error={hospitals.error || stats.error}
          loading={hospitals.loading && !hospitals.data}
          isEmpty={Boolean(hospitals.data) && list.length === 0}
          loadingText="Loading hospitals..."
          emptyText="No hospitals found."
        />

        {list.length > 0 && (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Hospital</th>
                  <th>Email</th>
                  <th>Email verified</th>
                  <th>Status</th>
                  <th>Auto check</th>
                  <th>Registered</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {list.map((hospital) => (
                  <tr key={hospital._id}>
                    <td>
                      <strong className="admin-cell-title">{hospital.name}</strong>
                      {hospital.phone && <small className="admin-cell-sub">{hospital.phone}</small>}
                    </td>
                    <td>{hospital.email}</td>
                    <td>
                      <span className={`cb-badge ${hospital.isEmailVerified ? 'cb-badge--success' : 'cb-badge--warning'}`}>
                        {hospital.isEmailVerified ? 'Verified' : 'Not verified'}
                      </span>
                    </td>
                    <td>
                      <div className="admin-badges">
                        <span className={`cb-badge ${STATUS_BADGE[hospital.status]}`}>{hospital.status}</span>
                        {hospital.isBlocked && <span className="cb-badge cb-badge--danger">blocked</span>}
                      </div>
                    </td>
                    <td>
                      {hospital.verificationScore == null ? (
                        <small className="admin-muted">Not checked</small>
                      ) : (
                        <span className={`cb-badge ${scoreBadge(hospital.verificationScore)}`}>
                          {hospital.verificationScore}/100
                        </span>
                      )}
                    </td>
                    <td>{formatDate(hospital.createdAt)}</td>
                    <td>
                      <Link to={adminHospitalDetailsPath(hospital._id)} className="cb-btn cb-btn-secondary cb-btn-sm">
                        Review
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Pagination className="admin-pagination" alwaysShow page={page} totalPages={totalPages}
          disabled={hospitals.loading} onPageChange={setPage} />
      </section>
    </AdminLayout>
  );
}

export default AdminHospitals;