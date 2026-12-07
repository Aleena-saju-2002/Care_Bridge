import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import StatusBadge from './StatusBadge';
import { useFetch } from '../../hooks/useFetch';
import { REVIEW_STATUS_BADGE } from '../../constants/medicalStatus';
import { TREATMENT_OPTIONS, formatRupees } from '../../pages/user/medical/medicalForm';
import type { ReviewApi, ReviewStats, ReviewStatus } from '../../services/medicalReview.service';
import './MedicalReview.css';

const PAGE_SIZE = 10;
type Tab = ReviewStatus | 'all';

interface Props {
  api: ReviewApi; // hospitalReviewApi or adminReviewApi
  showHospital?: boolean; // admin sees requests of every hospital
  defaultTab: Tab;
  tabs: { value: Tab; label: string }[];
  stats: { key: keyof ReviewStats; label: string; icon: string }[];
  statusLabels: Record<ReviewStatus, string>;
  detailsPath: (requestId: string) => string;
}

const treatmentLabel = (value: string) => TREATMENT_OPTIONS.find((option) => option.value === value)?.label ?? value;
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Stats + tabs + search + table of medical requests (used by the hospital and the admin)
export default function MedicalRequestsBoard({ api, showHospital = false, defaultTab, tabs, stats, statusLabels, detailsPath }: Props) {
  const [tab, setTab] = useState<Tab>(defaultTab);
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

  const requests = useFetch(
    () => api.list(page, PAGE_SIZE, debouncedSearch, tab === 'all' ? undefined : tab),
    `${page}|${debouncedSearch}|${tab}`,
  );
  const counts = useFetch(api.stats, 'review-stats');

  const list = requests.data?.data ?? [];
  const totalPages = Math.max(requests.data?.pagination.totalPages ?? 1, 1);
  const error = requests.error || counts.error;

  return (
    <>
      <div className="mv-stats">
        {stats.map((stat) => (
          <div key={stat.key} className="mv-stat">
            <span className="mv-stat-icon" aria-hidden="true">{stat.icon}</span>
            <div>
              <p>{stat.label}</p>
              <strong>{counts.data?.[stat.key] ?? '—'}</strong>
            </div>
          </div>
        ))}
      </div>

      <section className="mv-card">
        <div className="mv-toolbar">
          <div className="mv-tabs" role="tablist">
            {tabs.map((item) => (
              <button key={item.value} type="button" role="tab" aria-selected={tab === item.value}
                className={`mv-tab ${tab === item.value ? 'mv-tab--active' : ''}`}
                onClick={() => { setTab(item.value); setPage(1); }}>
                {item.label}
              </button>
            ))}
          </div>
          <div className="mv-toolbar-right">
            <input className="mv-search" type="search" placeholder="Search patient, condition..."
              value={search} onChange={(e) => setSearch(e.target.value)} />
            <Button variant="secondary" size="sm" disabled={requests.loading}
              onClick={() => { requests.reload(); counts.reload(); }}>
              ↻
            </Button>
          </div>
        </div>

        {error && <div className="cb-alert">{error}</div>}
        {requests.loading && !requests.data && !error && <p className="mv-empty">Loading requests...</p>}
        {requests.data && list.length === 0 && <p className="mv-empty">No medical requests here.</p>}

        {list.length > 0 && (
          <div className="mv-table-wrap">
            <table className="mv-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  {showHospital && <th>Hospital</th>}
                  <th>Treatment</th>
                  <th>Goal</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <strong className="mv-cell-title">{r.patientName}</strong>
                      <small className="mv-cell-sub">{r.medicalCondition}</small>
                    </td>
                    {showHospital && <td>{r.hospitalName}</td>}
                    <td>{treatmentLabel(r.treatmentType)}</td>
                    <td>{formatRupees(r.fundraisingGoal)}</td>
                    <td><StatusBadge label={statusLabels[r.status]} badge={REVIEW_STATUS_BADGE[r.status]} /></td>
                    <td>{formatDate(r.createdAt)}</td>
                    <td><Link to={detailsPath(r._id)} className="cb-btn cb-btn-secondary cb-btn-sm">Review</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="mv-pagination">
            <Button variant="secondary" size="sm" disabled={page <= 1 || requests.loading} onClick={() => setPage(page - 1)}>Previous</Button>
            <span>Page {page} of {totalPages}</span>
            <Button variant="secondary" size="sm" disabled={page >= totalPages || requests.loading} onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        )}
      </section>
    </>
  );
}