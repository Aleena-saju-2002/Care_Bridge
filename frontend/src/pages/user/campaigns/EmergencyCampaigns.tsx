import { useState } from 'react';
import UserLayout from '../../../components/user/UserLayout';
import CampaignCard from '../../../components/user/CampaignCard';
import ListStatus from '../../../components/common/ListStatus';
import Pagination from '../../../components/common/Pagination';
import { useFetch } from '../../../hooks/useFetch';
import { getEmergencyCampaigns } from '../../../services/campaign.service';
import './Campaigns.css';
import '../../../components/campaign/CampaignExtras.css';

const PAGE_SIZE = 9;

// User: urgent and critical patients. Critical first, then the nearest operation date.
function EmergencyCampaigns() {
  const [page, setPage] = useState(1);
  const campaigns = useFetch(() => getEmergencyCampaigns(page, PAGE_SIZE), String(page));
  const list = campaigns.data?.data ?? [];
  const totalPages = Math.max(campaigns.data?.pagination.totalPages ?? 1, 1);

  return (
    <UserLayout>
      <div className="cp-header">
        <div>
          <h1>🚨 Emergency campaigns</h1>
          <p>Patients who need treatment soon, verified by their hospital.</p>
        </div>
      </div>

      <div className="em-banner">
        <span aria-hidden="true">⏱️</span>
        <div>
          Sorted by urgency first (critical, then urgent), then by the nearest operation date.
          Campaigns whose deadline or operation date has passed are not shown here.
        </div>
      </div>

      <ListStatus
        className="ud-empty"
        error={campaigns.error}
        loading={campaigns.loading && !campaigns.data}
        isEmpty={Boolean(campaigns.data) && list.length === 0}
        loadingText="Loading emergency campaigns..."
        emptyText="No emergency campaigns right now."
      />

      <div className="cp-grid">
        {list.map((campaign) => <CampaignCard key={campaign._id} campaign={campaign} />)}
      </div>

      <Pagination className="cp-pagination" page={page} totalPages={totalPages}
        disabled={campaigns.loading} onPageChange={setPage} />
    </UserLayout>
  );
}

export default EmergencyCampaigns;