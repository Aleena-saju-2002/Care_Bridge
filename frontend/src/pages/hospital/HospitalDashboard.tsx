import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getHospitalStatus } from '../../services/hospital.service';
import type { HospitalStatus } from '../../services/hospital.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import HospitalLayout from '../../components/hospital/HospitalLayout';
import HospitalRequestsOverview from './HospitalRequestsOverview';
import './HospitalDashboard.css';

function HospitalDashboard() {
  const { user } = useAuth();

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

  const hospital = details?.hospital;

  return (
    <HospitalLayout>
      <section className="hd-card">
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

            {details.isBlocked && (
              <div className="cb-alert hd-blocked">Your hospital account is blocked. Please contact CareBridge support.</div>
            )}

            {details.verificationStatus === 'approved' && !details.isBlocked && <HospitalRequestsOverview />}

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
          </>
        )}
      </section>
    </HospitalLayout>
  );
}

export default HospitalDashboard;