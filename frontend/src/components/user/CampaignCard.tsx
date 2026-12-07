import { Link } from 'react-router-dom';
import AuthImage from '../common/AuthImage';
import { campaignPath } from '../../constants/routes';
import { getCampaignPhoto } from '../../services/campaign.service';
import type { Campaign } from '../../services/campaign.service';
import { formatRupees, treatmentLabel } from '../../pages/user/medical/medicalForm';
import '../../pages/user/campaigns/Campaigns.css';

// One approved patient: photo, title, disease, verifying hospital, goal
export default function CampaignCard({ campaign: c }: { campaign: Campaign }) {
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
      </div>
      <div className="cp-body">
        <h3>{c.campaignTitle}</h3>
        <p className="cp-disease">
          {c.medicalCondition} · {treatmentLabel(c.treatmentType)}
        </p>
        <p className="cp-story">{c.campaignStory}</p>
        <div className="cp-footer">
          <div>
            <small>Goal</small>
            <strong>{formatRupees(c.fundraisingGoal)}</strong>
          </div>
          <Link to={campaignPath(c._id)} className="cb-btn cb-btn-secondary cb-btn-sm">View details</Link>
        </div>
        <p className="cp-hospital">🏥 {c.hospitalName}</p>
      </div>
    </article>
  );
}