import HospitalLayout from '../../components/hospital/HospitalLayout';
import MedicalRequestsBoard from '../../components/medical/MedicalRequestsBoard';
import { HOSPITAL_STATUS_LABEL } from '../../constants/medicalStatus';
import { hospitalMedicalRequestPath } from '../../constants/routes';
import { hospitalReviewApi } from '../../services/medicalReview.service';

// Hospital: medical requests that patients sent to this hospital
function HospitalMedicalRequests() {
  return (
    <HospitalLayout>
      <div className="mv-head">
        <div>
          <h1>Medical requests</h1>
          <p>Patients who chose your hospital. Check their details and documents, then verify or reject.</p>
        </div>
      </div>
      <MedicalRequestsBoard
        api={hospitalReviewApi}
        defaultTab="pending"
        tabs={[
          { value: 'pending', label: 'To review' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
          { value: 'all', label: 'All' },
        ]}
        stats={[
          { key: 'pending', label: 'To review', icon: '⏳' },
          { key: 'total', label: 'All requests', icon: '📋' },
          { key: 'approved', label: 'Approved', icon: '✓' },
          { key: 'rejected', label: 'Rejected', icon: '✕' },
        ]}
        statusLabels={HOSPITAL_STATUS_LABEL}
        detailsPath={hospitalMedicalRequestPath}
      />
    </HospitalLayout>
  );
}

export default HospitalMedicalRequests;