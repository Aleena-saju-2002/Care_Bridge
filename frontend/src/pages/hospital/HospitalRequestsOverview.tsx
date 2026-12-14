import { Link } from 'react-router-dom';
import ListStatus from '../../components/common/ListStatus';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/medical/StatusBadge';
import { useFetch } from '../../hooks/useFetch';
import { ROUTES, hospitalMedicalRequestPath } from '../../constants/routes';
import { HOSPITAL_STATUS_LABEL, REVIEW_STATUS_BADGE } from '../../constants/medicalStatus';
import { treatmentLabel } from '../user/medical/medicalForm';
import { formatDate, formatRupees } from '../../utils/format';
import { hospitalReviewApi } from '../../services/medicalReview.service';
import '../../components/medical/MedicalReview.css';

const LATEST_COUNT = 5;

// Dashboard part for an approved hospital: request counts + the newest requests waiting for review.
// Shown only for approved hospitals (the API refuses other hospitals).
export default function HospitalRequestsOverview() {
  const stats = useFetch(hospitalReviewApi.stats, 'dashboard-stats');
  const waiting = useFetch(() => hospitalReviewApi.list(1, LATEST_COUNT, '', 'pending'), 'dashboard-pending');
  const list = waiting.data?.data ?? [];

  return (
    <section className="hd-requests">
      <div className="hd-requests-head">
        <div>
          <h3>Patients' medical requests</h3>
          <p>Patients who chose your hospital are waiting for you to verify their treatment details.</p>
        </div>
        <Link to={ROUTES.HOSPITAL_MEDICAL_REQUESTS} className="cb-btn cb-btn-primary cb-btn-sm">View all requests</Link>
      </div>

      <div className="mv-stats">
        <StatCard classPrefix="mv" icon="⏳" label="To review" value={stats.data?.pending} />
        <StatCard classPrefix="mv" icon="✓" label="Approved" value={stats.data?.approved} />
        <StatCard classPrefix="mv" icon="✕" label="Rejected" value={stats.data?.rejected} />
        <StatCard classPrefix="mv" icon="📋" label="All requests" value={stats.data?.total} />
      </div>

      <ListStatus
        className="mv-empty"
        error={stats.error || waiting.error}
        loading={waiting.loading && !waiting.data}
        isEmpty={Boolean(waiting.data) && list.length === 0}
        loadingText="Loading requests..."
        emptyText="No requests are waiting for review. 🎉"
      />

      {list.length > 0 && (
        <div className="mv-table-wrap">
          <table className="mv-table">
            <thead>
              <tr>
                <th>Patient</th>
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
                  <td>{treatmentLabel(r.treatmentType)}</td>
                  <td>{formatRupees(r.fundraisingGoal)}</td>
                  <td><StatusBadge label={HOSPITAL_STATUS_LABEL[r.status]} badge={REVIEW_STATUS_BADGE[r.status]} /></td>
                  <td>{formatDate(r.createdAt)}</td>
                  <td><Link to={hospitalMedicalRequestPath(r._id)} className="cb-btn cb-btn-secondary cb-btn-sm">Review</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}