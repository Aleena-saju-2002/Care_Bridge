import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/common/ConfirmModal';
import ReasonModal from '../../components/common/ReasonModal';
import MedicalRequestDetailsView from '../../components/medical/MedicalRequestDetailsView';
import AiVerificationPanel from '../../components/medical/AiVerificationPanel';
import StatusBadge from '../../components/medical/StatusBadge';
import { useFetch } from '../../hooks/useFetch';
import { ROUTES } from '../../constants/routes';
import { ADMIN_STATUS_LABEL, REVIEW_STATUS_BADGE } from '../../constants/medicalStatus';
import { adminReviewApi } from '../../services/medicalReview.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import '../../components/medical/MedicalReview.css';

type Dialog = 'approve' | 'reject' | null;

// Admin: one patient's request. The admin can approve or reject it at any time
// (also after the hospital decided), and must give a reason to reject.
function AdminMedicalRequestDetails() {
  const { requestId = '' } = useParams();
  const details = useFetch(() => adminReviewApi.get(requestId), requestId);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [saving, setSaving] = useState(false);
  const [openingDoc, setOpeningDoc] = useState('');

  const decide = async (action: () => Promise<{ message: string }>) => {
    try {
      setSaving(true);
      toast.success((await action()).message);
      setDialog(null);
      details.reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const openDocument = async (field: string) => {
    try {
      setOpeningDoc(field);
      await adminReviewApi.openDocument(requestId, field);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not open this document.'));
    } finally {
      setOpeningDoc('');
    }
  };

  const request = details.data;
  const hospitalDecided = Boolean(request?.hospitalReview);

  return (
    <AdminLayout>
      <Link to={ROUTES.ADMIN_MEDICAL_REQUESTS} className="mv-back">← All patients</Link>

      {details.loading && !request && <p className="mv-empty">Loading request...</p>}
      {details.error && <div className="cb-alert">{details.error}</div>}

      {request && (
        <>
          <div className="mv-head">
            <div>
              <h1>{request.patientName} — {request.medicalCondition}</h1>
              <div className="mv-head-badges">
                <StatusBadge label={ADMIN_STATUS_LABEL[request.status]} badge={REVIEW_STATUS_BADGE[request.status]} />
                <span className="mv-muted">Hospital: {request.hospitalName}</span>
              </div>
            </div>
            <div className="mv-actions">
              {request.status !== 'rejected' && (
                <Button variant="danger" onClick={() => setDialog('reject')}>Reject</Button>
              )}
              {request.status !== 'approved' && (
                <Button onClick={() => setDialog('approve')}>Approve</Button>
              )}
            </div>
          </div>
             <AiVerificationPanel
            report={request.aiVerification}
            onRerun={() => adminReviewApi.rerunAi(requestId)}
            onRefresh={details.reload}
          />

          <MedicalRequestDetailsView request={request} openingDoc={openingDoc} onOpenDocument={(field) => void openDocument(field)} />

          <ConfirmModal
            isOpen={dialog === 'approve'}
            title="Approve this request?"
            message={
              hospitalDecided
                ? `The hospital already decided on this request. Approving changes it to "Approved" and shows ${request.patientName}'s campaign to users.`
                : `The hospital has not reviewed this request yet. Approving shows ${request.patientName}'s campaign to users.`
            }
            confirmText="Approve"
            loading={saving}
            onConfirm={() => void decide(() => adminReviewApi.approve(requestId))}
            onCancel={() => setDialog(null)}
          />
          <ReasonModal
            isOpen={dialog === 'reject'}
            title="Reject this request?"
            message="The patient will see this reason. If the campaign is public, it is removed at once."
            loading={saving}
            onConfirm={(reason) => void decide(() => adminReviewApi.reject(requestId, reason))}
            onCancel={() => setDialog(null)}
          />
        </>
      )}
    </AdminLayout>
  );
}

export default AdminMedicalRequestDetails;