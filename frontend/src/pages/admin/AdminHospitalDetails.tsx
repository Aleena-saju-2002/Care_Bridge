import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/common/Button';
import ConfirmModal from '../../components/common/ConfirmModal';
import ReasonModal from '../../components/common/ReasonModal';
import AutoVerificationPanel from '../../components/admin/AutoVerificationPanel';
import { useFetch } from '../../hooks/useFetch';
import { formatDate } from '../../utils/format';
import { ROUTES } from '../../constants/routes';
import {
  applyVerificationSuggestion,
  approveHospital,
  getHospitalDetails,
  openHospitalDocument,
  rejectHospital,
  rerunHospitalVerification,
  setHospitalBlocked,
} from '../../services/admin.service';
import type { CorrectableField, HospitalDocuments } from '../../services/admin.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { STATUS_BADGE } from '../../constants/hospitalStatus';
import './AdminHospitals.css';

const DOCUMENTS: { field: keyof HospitalDocuments; label: string }[] = [
  { field: 'registrationCertificate', label: 'Registration certificate' },
  { field: 'license', label: 'Hospital license' },
  { field: 'idProof', label: 'Representative ID proof' },
  { field: 'addressProof', label: 'Address proof' },
  { field: 'bankProof', label: 'Bank proof' },
  { field: 'nabhCertificate', label: 'NABH certificate (optional)' },
  { field: 'governmentCertificate', label: 'Government certificate (optional)' },
];

type Dialog = 'approve' | 'reject' | 'block' | null;

function Row({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="admin-detail-row">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

// Admin: review one hospital, open its documents, then approve / reject / block
function AdminHospitalDetails() {
  const { hospitalId = '' } = useParams();
  const details = useFetch(() => getHospitalDetails(hospitalId), hospitalId);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [saving, setSaving] = useState(false);
  const [openingDoc, setOpeningDoc] = useState('');
  const [checking, setChecking] = useState(false);

  // While the checks are running on the server, load the page again every 3 seconds
  const checkStatus = details.data?.autoVerification?.status;
  const { reload } = details;
  useEffect(() => {
    if (checkStatus !== 'running') return;
    const id = window.setTimeout(reload, 3000);
    return () => window.clearTimeout(id);
  }, [checkStatus, details.data, reload]);

  const runCheckAction = async (action: () => Promise<{ message: string }>) => {
    try {
      setChecking(true);
      toast.info((await action()).message);
      window.setTimeout(reload, 1500); // the server has marked it "running" by now
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setChecking(false);
    }
  };

  const runAction = async (action: () => Promise<{ message: string }>) => {
    try {
      setSaving(true);
      const result = await action();
      toast.success(result.message);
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
      await openHospitalDocument(hospitalId, field);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not open this document.'));
    } finally {
      setOpeningDoc('');
    }
  };

  const hospital = details.data;

  return (
    <AdminLayout>
      <Link to={ROUTES.ADMIN_HOSPITALS} className="admin-back">← All hospitals</Link>

      {details.loading && !hospital && <div className="admin-message">Loading hospital...</div>}
      {details.error && <div className="cb-alert admin-error">{details.error}</div>}

      {hospital && (
        <>
          <div className="admin-detail-head">
            <div>
              <h1>{hospital.hospitalName}</h1>
              <div className="admin-badges">
                <span className={`cb-badge ${STATUS_BADGE[hospital.verificationStatus]}`}>{hospital.verificationStatus}</span>
                <span className={`cb-badge ${hospital.isEmailVerified ? 'cb-badge--success' : 'cb-badge--warning'}`}>
                  {hospital.isEmailVerified ? 'Email verified' : 'Email not verified'}
                </span>
                {hospital.isBlocked && <span className="cb-badge cb-badge--danger">blocked</span>}
              </div>
            </div>

            <div className="admin-actions">
              {hospital.verificationStatus !== 'rejected' && (
                <Button variant="danger" onClick={() => setDialog('reject')}>Reject</Button>
              )}
              {hospital.verificationStatus !== 'approved' && (
                <Button onClick={() => setDialog('approve')} disabled={!hospital.isEmailVerified}
                  title={hospital.isEmailVerified ? undefined : 'The hospital must verify its email first'}>
                  Approve
                </Button>
              )}
              <Button variant="secondary" onClick={() => setDialog('block')}>
                {hospital.isBlocked ? 'Unblock' : 'Block'}
              </Button>
            </div>
          </div>

          {hospital.verificationStatus === 'rejected' && hospital.rejectionReason && (
            <div className="cb-alert admin-error"><strong>Rejection reason:</strong> {hospital.rejectionReason}</div>
          )}

          <AutoVerificationPanel
            report={hospital.autoVerification}
            busy={checking}
            onRerun={() => void runCheckAction(() => rerunHospitalVerification(hospitalId))}
            onApply={(field: CorrectableField) =>
              void runCheckAction(() => applyVerificationSuggestion(hospitalId, field))
            }
          />

          <div className="admin-detail-grid">
            <section className="admin-panel">
              <h2 className="admin-detail-title">Hospital</h2>
              <Row label="Registration no." value={hospital.registrationNumber} />
              <Row label="Established" value={hospital.yearEstablished} />
              <Row label="Phone" value={hospital.phone} />
              <Row label="Website" value={hospital.website} />
              <Row label="Address" value={`${hospital.address}, ${hospital.city}, ${hospital.district}, ${hospital.state} ${hospital.pincode}`} />
              <Row label="Registered on" value={formatDate(hospital.createdAt)} />
            </section>

            <section className="admin-panel">
              <h2 className="admin-detail-title">Representative</h2>
              <Row label="Name" value={hospital.representativeName} />
              <Row label="Designation" value={hospital.representativeDesignation} />
              <Row label="Phone" value={hospital.representativePhone} />
              <Row label="Email" value={hospital.representativeEmail} />
            </section>

            <section className="admin-panel">
              <h2 className="admin-detail-title">Bank account</h2>
              <Row label="Account holder" value={hospital.bank.accountHolderName} />
              <Row label="Bank" value={hospital.bank.bankName} />
              <Row label="IFSC" value={hospital.bank.ifscCode} />
              <Row label="Type" value={hospital.bank.accountType} />
            </section>

            <section className="admin-panel">
              <h2 className="admin-detail-title">Documents</h2>
              <ul className="admin-docs">
                {DOCUMENTS.map((doc) => (
                  <li key={doc.field} className="admin-doc">
                    <span>📄 {doc.label}</span>
                    {hospital.documents[doc.field] ? (
                      <Button size="sm" variant="secondary" loading={openingDoc === doc.field} loadingText="Opening..."
                        onClick={() => void openDocument(doc.field)}>
                        View
                      </Button>
                    ) : (
                      <small className="admin-muted">Not uploaded</small>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <ConfirmModal
            isOpen={dialog === 'approve'}
            title="Approve this hospital?"
            message={`${hospital.hospitalName} will be able to verify patients on CareBridge.`}
            confirmText="Approve"
            loading={saving}
            onConfirm={() => void runAction(() => approveHospital(hospitalId))}
            onCancel={() => setDialog(null)}
          />
          <ReasonModal
            isOpen={dialog === 'reject'}
            title="Reject this hospital?"
            message="The hospital will see this reason on its dashboard."
            loading={saving}
            onConfirm={(reason) => void runAction(() => rejectHospital(hospitalId, reason))}
            onCancel={() => setDialog(null)}
          />
          <ConfirmModal
            isOpen={dialog === 'block'}
            title={hospital.isBlocked ? 'Unblock this hospital?' : 'Block this hospital?'}
            message={hospital.isBlocked ? 'The hospital will be able to log in again.' : 'The hospital will not be able to log in.'}
            confirmText={hospital.isBlocked ? 'Unblock' : 'Block'}
            danger={!hospital.isBlocked}
            loading={saving}
            onConfirm={() => void runAction(() => setHospitalBlocked(hospitalId, !hospital.isBlocked))}
            onCancel={() => setDialog(null)}
          />
        </>
      )}
    </AdminLayout>
  );
}

export default AdminHospitalDetails;