import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/common/Button';
import { useFetch } from '../../hooks/useFetch';
import { adminHospitalDetailsPath } from '../../constants/routes';
import { scoreBadge, STATUS_BADGE } from '../../constants/hospitalStatus';
import { getAdminHospitals, getHospitalStats } from '../../services/admin.service';
import type { HospitalStatus } from '../../services/admin.service';
import './AdminHospitals.css';

const PAGE_SIZE = 10;

type Tab = HospitalStatus | 'all';
const TABS: { value: Tab; label: string }[] = [
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All' },
];

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Admin: list of hospital registration requests
function AdminHospitals() {
  const [tab, setTab] = useState<Tab>('pending');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(id);
  }, [search]);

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
        <div className="admin-stat">
          <div className="admin-stat-icon admin-stat-icon--amber">⏳</div>
          <div><p>Pending</p><h2>{stats.data?.pending ?? '—'}</h2></div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-icon admin-stat-icon--green">✓</div>
          <div><p>Approved</p><h2>{stats.data?.approved ?? '—'}</h2></div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-icon admin-stat-icon--red">✕</div>
          <div><p>Rejected</p><h2>{stats.data?.rejected ?? '—'}</h2></div>
        </div>
        <div className="admin-stat">
          <div className="admin-stat-icon admin-stat-icon--blue">⛔</div>
          <div><p>Blocked</p><h2>{stats.data?.blocked ?? '—'}</h2></div>
        </div>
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

        {(hospitals.error || stats.error) && (
          <div className="cb-alert admin-error">{hospitals.error || stats.error}</div>
        )}

        <div className="admin-toolbar">
          <div className="admin-tabs" role="tablist">
            {TABS.map((item) => (
              <button key={item.value} type="button" role="tab" aria-selected={tab === item.value}
                className={`admin-tab ${tab === item.value ? 'admin-tab--active' : ''}`}
                onClick={() => changeTab(item.value)}>
                {item.label}
              </button>
            ))}
          </div>
          <input className="admin-search" type="search" placeholder="Search name, email or reg. number"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {hospitals.loading && !hospitals.data && <div className="admin-message">Loading hospitals...</div>}
        {hospitals.data && list.length === 0 && <div className="admin-message">No hospitals found.</div>}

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

        <div className="admin-pagination">
          <Button variant="secondary" size="sm" disabled={page <= 1 || hospitals.loading}
            onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span>Page {page} of {totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= totalPages || hospitals.loading}
            onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminHospitals;