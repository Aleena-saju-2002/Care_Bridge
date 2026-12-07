import type { ReactNode } from 'react';
import Button from '../common/Button';
import { TREATMENT_OPTIONS, formatRupees } from '../../pages/user/medical/medicalForm';
import type { MedicalDocuments, ReviewDecision, ReviewDetail } from '../../services/medicalReview.service';

const DOCUMENT_LABELS: { field: keyof MedicalDocuments; label: string }[] = [
  { field: 'medicalReport', label: 'Medical report' },
  { field: 'hospitalEstimate', label: 'Hospital cost estimate' },
  { field: 'idProof', label: 'Government ID proof' },
  { field: 'patientPhoto', label: 'Patient photograph' },
  { field: 'doctorLetter', label: "Doctor's letter" },
  { field: 'incomeCertificate', label: 'Income certificate' },
  { field: 'insuranceDocument', label: 'Insurance document' },
];

const treatmentLabel = (value: string) => TREATMENT_OPTIONS.find((option) => option.value === value)?.label ?? value;
const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

function Row({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="mv-row">
      <span>{label}</span>
      <strong>{value === undefined || value === null || value === '' ? '—' : value}</strong>
    </div>
  );
}

function Decision({ who, review }: { who: string; review: ReviewDecision | null }) {
  if (!review) return <li className="mv-history-wait">{who}: not reviewed yet</li>;
  return (
    <li className={review.decision === 'approved' ? 'mv-history-ok' : 'mv-history-no'}>
      <strong>{who} {review.decision === 'approved' ? 'approved' : 'rejected'}</strong> on {formatDate(review.reviewedAt)}
      {review.note && <span className="mv-history-note">“{review.note}”</span>}
    </li>
  );
}

interface Props {
  request: ReviewDetail;
  openingDoc: string;
  onOpenDocument: (field: string) => void;
}

// All details of one medical request, for the hospital and the admin
export default function MedicalRequestDetailsView({ request: r, openingDoc, onOpenDocument }: Props) {
  const stillNeeded = r.estimatedTreatmentCost - r.insuranceCoverage - r.familyContribution;

  return (
    <div className="mv-grid">
      <section className="mv-card">
        <h2>Patient</h2>
        <Row label="Name" value={r.patientName} />
        <Row label="Age" value={`${r.patientAge} years (born ${formatDate(r.dateOfBirth)})`} />
        <Row label="Gender" value={r.gender} />
        <Row label="Blood group" value={r.bloodGroup} />
        <Row label="Phone" value={r.phone} />
        <Row label="Email" value={r.email} />
        <Row label="Address" value={`${r.address}, ${r.city}, ${r.state} – ${r.pincode}`} />
      </section>

      <section className="mv-card">
        <h2>Medical</h2>
        <Row label="Condition" value={r.medicalCondition} />
        <Row label="Diagnosed on" value={formatDate(r.diagnosisDate)} />
        <Row label="Treatment" value={treatmentLabel(r.treatmentType)} />
        <Row label="Doctor" value={r.doctorName} />
        <Row label="Treatment date" value={r.treatmentDate ? formatDate(r.treatmentDate) : undefined} />
        <Row label="Hospital" value={r.hospitalName} />
        <p className="mv-text">{r.medicalDescription}</p>
      </section>

      <section className="mv-card">
        <h2>Money</h2>
        <Row label="Treatment cost" value={formatRupees(r.estimatedTreatmentCost)} />
        <Row label="Insurance" value={formatRupees(r.insuranceCoverage)} />
        <Row label="Family contribution" value={formatRupees(r.familyContribution)} />
        <Row label="Still needed" value={formatRupees(stillNeeded)} />
        <Row label="Fundraising goal" value={<span className="mv-goal">{formatRupees(r.fundraisingGoal)}</span>} />
      </section>

      <section className="mv-card">
        <h2>Documents</h2>
        <ul className="mv-docs">
          {DOCUMENT_LABELS.map((doc) => (
            <li key={doc.field}>
              <span>📄 {doc.label}</span>
              {r.documents[doc.field] ? (
                <Button size="sm" variant="secondary" loading={openingDoc === doc.field} loadingText="Opening..."
                  onClick={() => onOpenDocument(doc.field)}>
                  View
                </Button>
              ) : (
                <small className="mv-muted">Not uploaded</small>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="mv-card mv-span-2">
        <h2>Campaign</h2>
        <h3 className="mv-campaign-title">{r.campaignTitle}</h3>
        <p className="mv-text mv-story">{r.campaignStory}</p>
      </section>

      <section className="mv-card mv-span-2">
        <h2>Review history</h2>
        <ul className="mv-history">
          <li className="mv-history-ok"><strong>Submitted by patient</strong> on {formatDate(r.createdAt)}</li>
          <Decision who="Hospital" review={r.hospitalReview} />
          {r.adminReview && <Decision who="CareBridge admin" review={r.adminReview} />}
        </ul>
        {r.status === 'rejected' && r.rejectionReason && (
          <div className="cb-alert mv-reason">
            <strong>Rejection reason:</strong> {r.rejectionReason}
          </div>
        )}
      </section>
    </div>
  );
}