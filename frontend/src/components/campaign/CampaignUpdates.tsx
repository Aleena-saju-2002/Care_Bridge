import { Link, useParams } from 'react-router-dom';
import UserLayout from '../../../components/user/UserLayout';
import AuthImage from '../../../components/common/AuthImage';
import UpdatesChat from '../../../components/campaign/UpdatesChat';
import { useFetch } from '../../../hooks/useFetch';
import { campaignPath } from '../../../constants/routes';
import { getCampaign, getCampaignPhoto } from '../../../services/campaign.service';
import '../../../components/campaign/Chat.css';

// User: the patient's updates as a one-way chat. Donors read and react, they cannot write.
function CampaignUpdates() {
  const { campaignId = '' } = useParams();
  const campaign = useFetch(() => getCampaign(campaignId), campaignId);
  const c = campaign.data;

  return (
    <UserLayout>
      {campaign.error && <div className="cb-alert">{campaign.error}</div>}

      <div className="chat-page">
        <header className="chat-header">
          <Link to={campaignPath(campaignId)} className="chat-back" aria-label="Back to campaign details">←</Link>
          <div className="chat-avatar">
            {c?.hasPhoto ? (
              <AuthImage load={() => getCampaignPhoto(c._id)} cacheKey={`avatar-${c._id}`}
                alt="Patient" fallback={<span aria-hidden="true">🧑</span>} />
            ) : (
              <span aria-hidden="true">🧑</span>
            )}
          </div>
          <div className="chat-title">
            <strong>{c?.campaignTitle ?? 'Loading...'}</strong>
            <small>✓ Verified patient · updates</small>
          </div>
        </header>

        <UpdatesChat campaignId={campaignId} />

        <footer className="chat-footer">
          🔒 One-way updates: only the patient can post. Tap an emoji under a message to show your support.
        </footer>
      </div>
    </UserLayout>
  );
}

export default CampaignUpdates;