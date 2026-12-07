import { Link, useParams } from 'react-router-dom';
import UserLayout from '../../../components/user/UserLayout';
import AuthImage from '../../../components/common/AuthImage';
import { useFetch } from '../../../hooks/useFetch';
import { ROUTES } from '../../../constants/routes';
import { getCampaign, getCampaignPhoto } from '../../../services/campaign.service';
import { formatRupees, treatmentLabel } from '../medical/medicalForm';
import './Campaigns.css';

const formatDate = (value?: string) =>
  value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

// User: one approved patient — photo, story, disease details and the hospital's review only
function CampaignDetails() {
  const { campaignId = '' } = useParams();
  const campaign = useFetch(() => getCampaign(campaignId), campaignId);
  const c = campaign.data;

  return (
    <UserLayout>
      <Link to={ROUTES.USER_CAMPAIGNS} className="cp-back">← All patients</Link>

      {campaign.loading && !c && <div className="ud-empty">Loading...</div>}
      {campaign.error && <div className="cb-alert">{campaign.error}</div>}

      {c && (
        <div className="cp-details">
          <div className="cp-details-main">
            <div className="cp-details-photo">
              {c.hasPhoto ? (
                <AuthImage load={() => getCampaignPhoto(c._id)} cacheKey={c._id} alt={c.campaignTitle}
                  fallback={<span aria-hidden="true">🧑</span>} />
              ) : (
                <span aria-hidden="true">🧑</span>
              )}
            </div>
            <h1>{c.campaignTitle}</h1>
            <h2 className="cp-section-title">Patient's story</h2>
            <p className="cp-full-story">{c.campaignStory}</p>
          </div>

          <aside className="cp-details-side">
            <section className="cp-box">
              <h2 className="cp-section-title">Disease details</h2>
              <dl className="cp-facts">
                <div><dt>Condition</dt><dd>{c.medicalCondition}</dd></div>
                <div><dt>Treatment</dt><dd>{treatmentLabel(c.treatmentType)}</dd></div>
                <div><dt>Hospital</dt><dd>{c.hospitalName}</dd></div>
                <div><dt>Diagnosed</dt><dd>{formatDate(c.diagnosisDate)}</dd></div>
                <div><dt>Fundraising goal</dt><dd>{formatRupees(c.fundraisingGoal)}</dd></div>
              </dl>
            </section>

            <section className="cp-box cp-review">
              <h2 className="cp-section-title">Hospital review</h2>
              <p className="cp-review-head">
                ✓ Verified by <strong>{c.verifiedBy === 'hospital' ? c.hospitalName : 'CareBridge'}</strong>
              </p>
              <small>on {formatDate(c.verifiedAt)}</small>
              {c.hospitalReviewNote && <blockquote>“{c.hospitalReviewNote}”</blockquote>}
            </section>
          </aside>
        </div>
      )}
    </UserLayout>
  );
}

export default CampaignDetails;