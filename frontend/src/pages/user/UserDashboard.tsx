import { Link } from 'react-router-dom';
import UserLayout from '../../components/user/UserLayout';
import { ROUTES } from '../../constants/routes';
import CampaignCard from '../../components/user/CampaignCard';
import { useFetch } from '../../hooks/useFetch';
import { getEmergencyCampaigns } from '../../services/campaign.service';

const LATEST_CASES = 3;

function UserDashboard() {
  // Urgent and critical patients, critical first, then the nearest operation date
  const latest = useFetch(() => getEmergencyCampaigns(1, LATEST_CASES), 'home-emergency-cases');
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
            <Link to={ROUTES.USER_CAMPAIGNS} className="cb-btn cb-btn-primary">Donate now ♡</Link>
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
              These patients require treatment soon. Your timely support can make
              a critical difference today.
            </p>
          </div>
          <Link to={ROUTES.USER_EMERGENCY}>View all emergency cases →</Link>
        </div>
        {latest.error && <div className="cb-alert">{latest.error}</div>}
        {latest.data && cases.length === 0 && (
          <div className="ud-empty">
            No emergency cases right now. <Link to={ROUTES.USER_CAMPAIGNS}>Browse all patients</Link>
          </div>
        )}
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