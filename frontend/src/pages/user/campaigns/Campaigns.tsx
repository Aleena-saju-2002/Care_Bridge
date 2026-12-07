import { useEffect, useState } from 'react';
import UserLayout from '../../../components/user/UserLayout';
import CampaignCard from '../../../components/user/CampaignCard';
import Button from '../../../components/common/Button';
import { useFetch } from '../../../hooks/useFetch';
import { getCampaigns } from '../../../services/campaign.service';
import './Campaigns.css';

const PAGE_SIZE = 12;

// User: every patient whose request was approved (verified by the hospital)
function Campaigns() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(id);
  }, [search]);

  const campaigns = useFetch(() => getCampaigns(page, PAGE_SIZE, debouncedSearch), `${page}|${debouncedSearch}`);
  const list = campaigns.data?.data ?? [];
  const totalPages = Math.max(campaigns.data?.pagination.totalPages ?? 1, 1);

  return (
    <UserLayout>
      <div className="cp-header">
        <div>
          <h1>Patients who need your help</h1>
          <p>Every patient here was verified before being shown.</p>
        </div>
        <input className="cp-search" type="search" placeholder="Search by disease, title or hospital"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {campaigns.error && <div className="cb-alert">{campaigns.error}</div>}
      {campaigns.loading && !campaigns.data && <div className="ud-empty">Loading patients...</div>}
      {campaigns.data && list.length === 0 && (
        <div className="ud-empty">
          {debouncedSearch ? `No patients match “${debouncedSearch}”.` : 'No verified patients yet.'}
        </div>
      )}

      <div className="cp-grid">
        {list.map((campaign) => <CampaignCard key={campaign._id} campaign={campaign} />)}
      </div>

      {totalPages > 1 && (
        <div className="cp-pagination">
          <Button variant="secondary" size="sm" disabled={page <= 1 || campaigns.loading} onClick={() => setPage(page - 1)}>Previous</Button>
          <span>Page {page} of {totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= totalPages || campaigns.loading} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </UserLayout>
  );
}

export default Campaigns;