import { Link } from 'react-router-dom';
import StatusBadge from '../../components/medical/StatusBadge';
import { useFetch } from '../../hooks/useFetch';
import { ROUTES, hospitalMedicalRequestPath } from '../../constants/routes';
import { HOSPITAL_STATUS_LABEL, REVIEW_STATUS_BADGE } from '../../constants/medicalStatus';
import { TREATMENT_OPTIONS, formatRupees } from '../user/medical/medicalForm';
import { hospitalReviewApi } from '../../services/medicalReview.service';
import '../../components/medical/MedicalReview.css';

const LATEST_COUNT = 5;
const treatmentLabel = (value: string) => TREATMENT_OPTIONS.find((option) => option.value === value)?.label ?? value;
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Dashboard part for an approved hospital: request counts + the newest requests waiting for review.
// Shown only for approved hospitals (the API refuses other hospitals).
export default function HospitalRequestsOverview() {
  const stats = useFetch(hospitalReviewApi.stats, 'dashboard-stats');
  const waiting = useFetch(() => hospitalReviewApi.list(1, LATEST_COUNT, '', 'pending'), 'dashboard-pending');
  const list = waiting.data?.data ?? [];
  const error = stats.error || waiting.error;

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
        <div className="mv-stat"><span className="mv-stat-icon" aria-hidden="true">⏳</span><div><p>To review</p><strong>{stats.data?.pending ?? '—'}</strong></div></div>
        <div className="mv-stat"><span className="mv-stat-icon" aria-hidden="true">✓</span><div><p>Approved</p><strong>{stats.data?.approved ?? '—'}</strong></div></div>
        <div className="mv-stat"><span className="mv-stat-icon" aria-hidden="true">✕</span><div><p>Rejected</p><strong>{stats.data?.rejected ?? '—'}</strong></div></div>
        <div className="mv-stat"><span className="mv-stat-icon" aria-hidden="true">📋</span><div><p>All requests</p><strong>{stats.data?.total ?? '—'}</strong></div></div>
      </div>

      {error && <div className="cb-alert">{error}</div>}
      {waiting.loading && !waiting.data && !error && <p className="mv-empty">Loading requests...</p>}
      {waiting.data && list.length === 0 && <p className="mv-empty">No requests are waiting for review. 🎉</p>}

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