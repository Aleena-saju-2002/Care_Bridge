import UserLayout from '../../../components/user/UserLayout';
import CampaignCard from '../../../components/user/CampaignCard';
import ListStatus from '../../../components/common/ListStatus';
import Pagination from '../../../components/common/Pagination';
import SearchInput from '../../../components/common/SearchInput';
import { useFetch } from '../../../hooks/useFetch';
import { useSearchPaging } from '../../../hooks/useSearchPaging';
import { getCampaigns } from '../../../services/campaign.service';
import './Campaigns.css';

const PAGE_SIZE = 12;

// User: every patient whose request was approved (verified by the hospital)
function Campaigns() {
  const { page, setPage, search, setSearch, debouncedSearch } = useSearchPaging();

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
        <SearchInput className="cp-search" placeholder="Search by disease, title or hospital"
          value={search} onChange={setSearch} />
      </div>

      <ListStatus
        className="ud-empty"
        error={campaigns.error}
        loading={campaigns.loading && !campaigns.data}
        isEmpty={Boolean(campaigns.data) && list.length === 0}
        loadingText="Loading patients..."
        emptyText={debouncedSearch ? `No patients match “${debouncedSearch}”.` : 'No verified patients yet.'}
      />

      <div className="cp-grid">
        {list.map((campaign) => <CampaignCard key={campaign._id} campaign={campaign} />)}
      </div>

      <Pagination className="cp-pagination" page={page} totalPages={totalPages}
        disabled={campaigns.loading} onPageChange={setPage} />
    </UserLayout>
  );
}

export default Campaigns;