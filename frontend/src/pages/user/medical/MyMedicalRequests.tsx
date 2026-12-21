import { Link } from 'react-router-dom';
import UserLayout from '../../../components/user/UserLayout';
import Button from '../../../components/common/Button';
import { useFetch } from '../../../hooks/useFetch';
import { manageCampaignPath, ROUTES } from '../../../constants/routes';
import { getMyMedicalRequests } from '../../../services/medicalRequest.service';
import type { MedicalRequestStatus } from '../../../services/medicalRequest.service';
import { formatDate, formatRupees } from '../../../utils/format';
import './Medical.css';


const STATUS: Record<MedicalRequestStatus, { label: string; badge: string; text: string }> = {
  pending: {
    label: 'Hospital review pending',
    badge: 'cb-badge--warning',
    text: 'The hospital is checking your details. This usually takes 1-2 business days.',
  },
  
  approved: {
    label: 'Approved',
    badge: 'cb-badge--success',
    text: 'Verified. Your campaign is now visible to donors on the "Donate" page.',
  },
  rejected: {
    label: 'Rejected',
    badge: 'cb-badge--danger',
    text: 'This request could not be verified.',
  },
};


// User: list of their own medical fund requests and their status
function MyMedicalRequests() {
  const requests = useFetch(getMyMedicalRequests, 'my-medical-requests');
  const list = requests.data ?? [];

  return (
    <UserLayout>
      <div className="mr-page">
        <header className="mr-header">
          <div>
            <h1>My Medical Requests</h1>
            <p>Track the status of your medical assistance applications.</p>
          </div>
          <div className="mr-header-actions">
            <Button variant="secondary" size="sm" onClick={requests.reload} disabled={requests.loading}>↻ Refresh</Button>
            <Link to={ROUTES.USER_MEDICAL_APPLY} className="cb-btn cb-btn-primary cb-btn-sm">+ New Application</Link>
          </div>
        </header>

        {requests.error && <div className="cb-alert">{requests.error}</div>}
        {requests.loading && !requests.data && <div className="ud-empty">Loading your requests...</div>}

        {requests.data && list.length === 0 && (
          <div className="ud-empty">
            <p>You have not submitted any medical requests yet.</p>
            <Link to={ROUTES.USER_MEDICAL_APPLY} className="cb-btn cb-btn-primary mr-empty-btn">Start Application</Link>
          </div>
        )}

        <div className="mr-requests">
          {list.map((request) => {
            const status = STATUS[request.status];
            return (
              <article key={request._id} className="mr-request">
                <div className="mr-request-head">
                  <h2>{request.campaignTitle}</h2>
                  <span className={`cb-badge ${status.badge}`}>{status.label}</span>
                </div>
                <dl className="mr-request-facts">
                  <div><dt>Patient</dt><dd>{request.patientName}</dd></div>
                  <div><dt>Condition</dt><dd>{request.medicalCondition}</dd></div>
                  <div><dt>Hospital</dt><dd>{request.hospitalName}</dd></div>
                  <div><dt>Goal</dt><dd>{formatRupees(request.fundraisingGoal)}</dd></div>
                  <div><dt>Submitted</dt><dd>{formatDate(request.createdAt)}</dd></div>
                </dl>
                <p className="mr-request-status">{status.text}</p>
                {request.status !== 'rejected' && (
                  <Link to={manageCampaignPath(request._id)} className="cb-btn cb-btn-secondary cb-btn-sm mr-empty-btn">
                    {request.status === 'approved' ? 'Manage campaign & post updates' : 'Edit campaign'}
                  </Link>
                )}
                {request.status === 'rejected' && request.rejectionReason && (
                  <div className="cb-alert mr-request-reason">
                    <strong>Reason:</strong> {request.rejectionReason}
                    <br />
                    You can submit a new application with the corrected information.
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </UserLayout>
  );
}

export default MyMedicalRequests;