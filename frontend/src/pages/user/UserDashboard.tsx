import { Link } from 'react-router-dom';
import UserLayout from '../../components/user/UserLayout';
import { ROUTES } from '../../constants/routes';
import CampaignCard from '../../components/user/CampaignCard';
import { useFetch } from '../../hooks/useFetch';
import { getCampaigns } from '../../services/campaign.service';

const LATEST_CASES = 3;

function UserDashboard() {
  // The newest patients verified by their hospital
  const latest = useFetch(() => getCampaigns(1, LATEST_CASES), 'home-latest-cases');
  const cases = latest.data?.data ?? [];

  return (
    <UserLayout>
      <section className="ud-hero">
        <div>
          <span className="ud-tag">TRUSTED MEDICAL CROWDFUNDING</span>
          <h1>
            Together we can <span>save lives.</span>
          </h1>
          <p>
            Join a compassionate community dedicated to providing urgent financial relief for
            verified medical treatments. Secure, transparent, and direct to hospitals.
          </p>
          <div className="ud-hero-buttons">
            <button type="button" className="cb-btn cb-btn-primary">Donate now ♡</button>
            <Link to={ROUTES.USER_HOSPITALS} className="cb-btn cb-btn-secondary">Explore hospitals</Link>
          </div>
          <div className="ud-features">
            <span>✓ Verified hospitals</span>
            <span>🔒 Secure donations</span>
            <span>🌐 100% transparent</span>
          </div>
        </div>

        <div className="ud-hero-visual" aria-hidden="true">
          <div>
            <h3>CAREBRIDGE</h3>
            <p>SUPPORTING HEALTHCARE TOGETHER</p>
          </div>
        </div>
      </section>

      <section className="ud-section">
        <div className="ud-section-header">
          <div>
            <h2>🚨 Emergency cases</h2>
            <p>
              These patients require immediate medical intervention. Your timely support can make
              a critical difference today.
            </p>
          </div>
          <Link to={ROUTES.USER_CAMPAIGNS}>View all cases →</Link>
        </div>
        {latest.error && <div className="cb-alert">{latest.error}</div>}
        {latest.data && cases.length === 0 && <div className="ud-empty">No verified patients yet.</div>}
        {cases.length > 0 && (
          <div className="cp-grid ud-cases">
            {cases.map((campaign) => <CampaignCard key={campaign._id} campaign={campaign} />)}
          </div>
        )}
      </section>
    </UserLayout>
  );
}

export default UserDashboard;