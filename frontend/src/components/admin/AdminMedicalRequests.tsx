import AdminLayout from '../../components/admin/AdminLayout';
import MedicalRequestsBoard from '../../components/medical/MedicalRequestsBoard';
import { ADMIN_STATUS_LABEL } from '../../constants/medicalStatus';
import { adminMedicalRequestPath } from '../../constants/routes';
import { adminReviewApi } from '../../services/medicalReview.service';

// Admin: "Patient management" — every medical request from every hospital
function AdminMedicalRequests() {
  return (
    <AdminLayout>
      <div className="admin-welcome">
        <h1>Patient management</h1>
        <p>All patients' medical requests, from every hospital. Open one to see details, then approve or reject.</p>
      </div>
      <MedicalRequestsBoard
        api={adminReviewApi}
        showHospital
        defaultTab="all"
        tabs={[
          { value: 'all', label: 'All' },
          { value: 'pending', label: 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
        ]}
        stats={[
          { key: 'total', label: 'All patients', icon: '👥' },
          { key: 'pending', label: 'Pending', icon: '⏳' },
          { key: 'approved', label: 'Approved', icon: '✓' },
          { key: 'rejected', label: 'Rejected', icon: '✕' },
        ]}
        statusLabels={ADMIN_STATUS_LABEL}
        detailsPath={adminMedicalRequestPath}
      />
    </AdminLayout>
  );
}

export default AdminMedicalRequests;