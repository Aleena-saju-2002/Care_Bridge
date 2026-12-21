import { Link } from 'react-router-dom';
import AuthImage from '../common/AuthImage';
import ProgressBar from '../campaign/ProgressBar';
import { campaignPath } from '../../constants/routes';
import { URGENCY_BADGE, URGENCY_LABEL } from '../../constants/campaignFilters';
import { getCampaignPhoto } from '../../services/campaign.service';
import type { Campaign } from '../../services/campaign.service';
import { treatmentLabel } from '../../pages/user/medical/medicalForm';
import { deadlineLabel, formatDate } from '../../utils/format';
import '../../pages/user/campaigns/Campaigns.css';
import '../campaign/CampaignExtras.css';

// One approved patient: photo, title, disease, progress, deadline, verifying hospital
export default function CampaignCard({ campaign: c }: { campaign: Campaign }) {
  const deadline = deadlineLabel(c.deadline);

  return (
    <article className="cp-card">
      <div className="cp-photo">
        {c.hasPhoto ? (
          <AuthImage
            load={() => getCampaignPhoto(c._id)}
            cacheKey={c._id}
            alt={c.campaignTitle}
            fallback={<span aria-hidden="true">🧑</span>}
          />
        ) : (
          <span aria-hidden="true">🧑</span>
        )}
        <span className="cb-badge cb-badge--success cp-verified">✓ Verified</span>
        {c.urgency !== 'normal' && (
          <div className="cp-chips">
            <span className={`cb-badge ${URGENCY_BADGE[c.urgency]}`}>🚨 {URGENCY_LABEL[c.urgency]}</span>
          </div>
        )}
      </div>

      <div className="cp-body">
        <h3>{c.campaignTitle}</h3>
        <p className="cp-disease">
          {c.medicalCondition} · {treatmentLabel(c.treatmentType)}
        </p>
        <p className="cp-story">{c.campaignStory}</p>

        <ProgressBar raised={c.raisedAmount} goal={c.fundraisingGoal} />

        <div className="cp-facts-row">
          <span>
            ⏳ <strong className={deadline === 'Ended' ? 'cp-ended' : undefined}>{deadline}</strong>
          </span>
          {c.treatmentDate && <span>🏥 Operation: <strong>{formatDate(c.treatmentDate)}</strong></span>}
        </div>

        <div className="cp-footer">
          <span className="cp-hospital">🏥 {c.hospitalName}</span>
          <Link to={campaignPath(c._id)} className="cb-btn cb-btn-secondary cb-btn-sm">View details</Link>
        </div>
      </div>
    </article>
  );
}