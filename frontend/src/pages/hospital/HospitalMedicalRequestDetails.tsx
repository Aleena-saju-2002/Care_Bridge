import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import HospitalLayout from '../../components/hospital/HospitalLayout';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/common/ConfirmModal';
import ReasonModal from '../../components/common/ReasonModal';
import MedicalRequestDetailsView from '../../components/medical/MedicalRequestDetailsView';
import AiVerificationPanel from '../../components/medical/AiVerificationPanel';
import StatusBadge from '../../components/medical/StatusBadge';
import { useFetch } from '../../hooks/useFetch';
import { ROUTES } from '../../constants/routes';
import { HOSPITAL_STATUS_LABEL, REVIEW_STATUS_BADGE } from '../../constants/medicalStatus';
import { hospitalReviewApi } from '../../services/medicalReview.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import '../../components/medical/MedicalReview.css';

type Dialog = 'approve' | 'reject' | null;

// Hospital: check one patient's request, then approve or reject it (the hospital's decision is final)
function HospitalMedicalRequestDetails() {
  const { requestId = '' } = useParams();
  const details = useFetch(() => hospitalReviewApi.get(requestId), requestId);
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
      await hospitalReviewApi.openDocument(requestId, field);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not open this document.'));
    } finally {
      setOpeningDoc('');
    }
  };

  const request = details.data;

  return (
    <HospitalLayout>
      <Link to={ROUTES.HOSPITAL_MEDICAL_REQUESTS} className="mv-back">← All medical requests</Link>

      {details.loading && !request && <p className="mv-empty">Loading request...</p>}
      {details.error && <div className="cb-alert">{details.error}</div>}

      {request && (
        <>
          <div className="mv-head">
            <div>
              <h1>{request.patientName} — {request.medicalCondition}</h1>
              <div className="mv-head-badges">
                <StatusBadge label={HOSPITAL_STATUS_LABEL[request.status]} badge={REVIEW_STATUS_BADGE[request.status]} />
              </div>
            </div>
            {request.status === 'pending' && (
              <div className="mv-actions">
                <Button variant="danger" onClick={() => setDialog('reject')}>Reject</Button>
                <Button onClick={() => setDialog('approve')}>Approve</Button>
              </div>
            )}
          </div>
                    <AiVerificationPanel
            report={request.aiVerification}
            onRerun={() => hospitalReviewApi.rerunAi(requestId)}
            onRefresh={details.reload}
          />


          <MedicalRequestDetailsView request={request} openingDoc={openingDoc} onOpenDocument={(field) => void openDocument(field)} />

          <ConfirmModal
            isOpen={dialog === 'approve'}
            title="Approve this request?"
            message={`You confirm that ${request.patientName} is your patient and the medical details and treatment cost are correct. The patient's campaign can then be published.`}
            confirmText="Approve"
            loading={saving}
            onConfirm={() => void decide(() => hospitalReviewApi.approve(requestId))}
            onCancel={() => setDialog(null)}
          />
          <ReasonModal
            isOpen={dialog === 'reject'}
            title="Reject this request?"
            message="The patient will see this reason and can submit a corrected request."
            loading={saving}
            onConfirm={(reason) => void decide(() => hospitalReviewApi.reject(requestId, reason))}
            onCancel={() => setDialog(null)}
          />
        </>
      )}
    </HospitalLayout>
  );
}

export default HospitalMedicalRequestDetails;