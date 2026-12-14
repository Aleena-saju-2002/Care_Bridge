import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../common/Button';
import ListStatus from '../common/ListStatus';
import Pagination from '../common/Pagination';
import SearchInput from '../common/SearchInput';
import StatCard from '../common/StatCard';
import Tabs from '../common/Tabs';
import type { TabItem } from '../common/Tabs';
import StatusBadge from './StatusBadge';
import { useFetch } from '../../hooks/useFetch';
import { useSearchPaging } from '../../hooks/useSearchPaging';
import { REVIEW_STATUS_BADGE } from '../../constants/medicalStatus';
import { treatmentLabel } from '../../pages/user/medical/medicalForm';
import { formatDate, formatRupees } from '../../utils/format';
import type { ReviewApi, ReviewStats, ReviewStatus } from '../../services/medicalReview.service';
import './MedicalReview.css';

const PAGE_SIZE = 10;
type Tab = ReviewStatus | 'all';

interface Props {
  api: ReviewApi; // hospitalReviewApi or adminReviewApi
  showHospital?: boolean; // admin sees requests of every hospital
  defaultTab: Tab;
  tabs: TabItem<Tab>[];
  stats: { key: keyof ReviewStats; label: string; icon: string }[];
  statusLabels: Record<ReviewStatus, string>;
  detailsPath: (requestId: string) => string;
}

// Stats + tabs + search + table of medical requests (used by the hospital and the admin)
export default function MedicalRequestsBoard({ api, showHospital = false, defaultTab, tabs, stats, statusLabels, detailsPath }: Props) {
  const [tab, setTab] = useState<Tab>(defaultTab);
  const { page, setPage, search, setSearch, debouncedSearch } = useSearchPaging();

  const requests = useFetch(
    () => api.list(page, PAGE_SIZE, debouncedSearch, tab === 'all' ? undefined : tab),
    `${page}|${debouncedSearch}|${tab}`,
  );
  const counts = useFetch(api.stats, 'review-stats');

  const list = requests.data?.data ?? [];
  const totalPages = Math.max(requests.data?.pagination.totalPages ?? 1, 1);

  const changeTab = (value: Tab) => {
    setTab(value);
    setPage(1);
  };

  return (
    <>
      <div className="mv-stats">
        {stats.map((stat) => (
          <StatCard key={stat.key} classPrefix="mv" icon={stat.icon} label={stat.label} value={counts.data?.[stat.key]} />
        ))}
      </div>

      <section className="mv-card">
        <div className="mv-toolbar">
          <Tabs classPrefix="mv" tabs={tabs} value={tab} onChange={changeTab} />
          <div className="mv-toolbar-right">
            <SearchInput className="mv-search" placeholder="Search patient, condition..." value={search} onChange={setSearch} />
            <Button variant="secondary" size="sm" disabled={requests.loading}
              onClick={() => { requests.reload(); counts.reload(); }}>
              ↻
            </Button>
          </div>
        </div>

        <ListStatus
          className="mv-empty"
          error={requests.error || counts.error}
          loading={requests.loading && !requests.data}
          isEmpty={Boolean(requests.data) && list.length === 0}
          loadingText="Loading requests..."
          emptyText="No medical requests here."
        />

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

        <Pagination className="mv-pagination" page={page} totalPages={totalPages}
          disabled={requests.loading} onPageChange={setPage} />
      </section>
    </>
  );
}