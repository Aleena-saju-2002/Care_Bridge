import { Link, useParams } from 'react-router-dom';
import UserLayout from '../../../components/user/UserLayout';
import AuthImage from '../../../components/common/AuthImage';
import { useFetch } from '../../../hooks/useFetch';
import { ROUTES, campaignUpdatesPath } from '../../../constants/routes';
import { getCampaign, getCampaignPhoto } from '../../../services/campaign.service';
import { getCampaignUpdates } from '../../../services/campaignUpdate.service';
import { treatmentLabel } from '../medical/medicalForm';
import { deadlineLabel, formatDate, formatRupees } from '../../../utils/format';
import './Campaigns.css';
import '../../../components/campaign/Chat.css';

import ProgressBar from '../../../components/campaign/ProgressBar';
import { URGENCY_BADGE, URGENCY_LABEL } from '../../../constants/campaignFilters';
import '../../../components/campaign/CampaignExtras.css';

// User: one approved patient: photo, story, disease details, the hospital's review
// and a button to the patient's updates (a one-way chat)
function CampaignDetails() {
  const { campaignId = '' } = useParams();
  const campaign = useFetch(() => getCampaign(campaignId), campaignId);
  const updates = useFetch(() => getCampaignUpdates(campaignId, 1, 1), `count|${campaignId}`);
  const c = campaign.data;
  const updateCount = updates.data?.pagination.total ?? 0;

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
                  {c.urgency !== 'normal' && (
              <p><span className={`cb-badge ${URGENCY_BADGE[c.urgency]}`}>🚨 {URGENCY_LABEL[c.urgency]} case</span></p>
            )}
            <ProgressBar raised={c.raisedAmount} goal={c.fundraisingGoal} />
            <h2 className="cp-section-title">Patient's story</h2>
            <p className="cp-full-story">{c.campaignStory}</p>

            <section className="cd-updates">
              <h2 className="cp-section-title">Treatment and recovery updates</h2>
              <p>
                {updateCount > 0
                  ? `The patient has shared ${updateCount} update${updateCount === 1 ? '' : 's'}. Read them and react with an emoji.`
                  : 'No updates yet. When the patient shares progress, it will appear here.'}
              </p>
              <Link to={campaignUpdatesPath(c._id)} className="cb-btn cb-btn-primary">
                💬 Updates{updateCount > 0 ? ` (${updateCount})` : ''}
              </Link>
            </section>
          </div>

          <aside className="cp-details-side">
            <section className="cp-box">
              <h2 className="cp-section-title">Disease details</h2>
              <dl className="cp-facts">
                                {c.treatmentDate && <div><dt>Operation date</dt><dd>{formatDate(c.treatmentDate)}</dd></div>}
                <div><dt>Condition</dt><dd>{c.medicalCondition}</dd></div>
                <div><dt>Treatment</dt><dd>{treatmentLabel(c.treatmentType)}</dd></div>
                <div><dt>Hospital</dt><dd>{c.hospitalName}</dd></div>
                <div><dt>Diagnosed</dt><dd>{formatDate(c.diagnosisDate)}</dd></div>
                <div><dt>Fundraising goal</dt><dd>{formatRupees(c.fundraisingGoal)}</dd></div>
                <div>
                  <dt>Deadline</dt>
                  <dd>{c.deadline ? `${formatDate(c.deadline)} · ${deadlineLabel(c.deadline)}` : 'No deadline'}</dd>
                </div>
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