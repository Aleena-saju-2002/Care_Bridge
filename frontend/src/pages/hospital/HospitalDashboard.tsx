import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getHospitalStatus } from '../../services/hospital.service';
import type { HospitalStatus } from '../../services/hospital.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { ROUTES } from '../../constants/routes';
import Button from '../../components/common/Button';
import './HospitalDashboard.css';

function HospitalDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [details, setDetails] = useState<HospitalStatus | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    getHospitalStatus()
      .then((response) => {
        if (active) setDetails(response);
      })
      .catch((err: unknown) => {
        if (active) setError(getErrorMessage(err, 'Unable to load hospital status.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const hospital = details?.hospital;

  return (
    <main className="hd-page">
      <section className="hd-card">
        <div className="hd-top">
          <div>
            <h1>CareBridge</h1>
            <p>Hospital dashboard</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => void handleLogout()}>
            Logout
          </Button>
        </div>

        <h2 className="hd-welcome">
          Welcome, {hospital?.hospitalName || user?.hospitalName || 'Hospital'}
        </h2>

        {loading && <p className="hd-loading">Loading your hospital status...</p>}
        {error && <div className="cb-alert">{error}</div>}

        {details && (
          <>
            <div className={`hd-status hd-status--${details.verificationStatus}`}>
              <span className="hd-status-label">Verification status</span>
              <strong>{details.verificationStatus.toUpperCase()}</strong>

              {details.verificationStatus === 'pending' && (
                <p>
                  Your registration is awaiting admin review. You will receive access to approved
                  hospital features after approval.
                </p>
              )}
              {details.verificationStatus === 'approved' && <p>Your hospital has been approved.</p>}
              {details.verificationStatus === 'rejected' && (
                <p>Reason: {details.rejectionReason || 'No reason provided.'}</p>
              )}
            </div>

            <div className="hd-info">
              <h3>Hospital information</h3>
              <p className="hd-info-row">
                <strong>Email:</strong>
                {hospital?.representativeEmail || user?.representativeEmail || '—'}
              </p>
              <p className="hd-info-row"><strong>City:</strong>{hospital?.city || '—'}</p>
              <p className="hd-info-row"><strong>District:</strong>{hospital?.district || '—'}</p>
              <p className="hd-info-row"><strong>Phone:</strong>{hospital?.phone || '—'}</p>
              <p className="hd-info-row">
                <strong>Email verified:</strong>
                {details.isEmailVerified ? 'Yes' : 'No'}
              </p>
            </div>

            {details.verificationStatus === 'approved' && (
              <p className="hd-approved-note">
                Your hospital is approved. You can now access features provided for approved hospitals.
              </p>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default HospitalDashboard;