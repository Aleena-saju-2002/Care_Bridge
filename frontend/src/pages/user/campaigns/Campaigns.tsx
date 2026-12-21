import { useState } from 'react';
import UserLayout from '../../../components/user/UserLayout';
import CampaignCard from '../../../components/user/CampaignCard';
import CampaignFilters from '../../../components/campaign/CampaignFilters';
import { DEFAULT_FILTERS } from '../../../constants/campaignFilters';
import type { FilterValues } from '../../../constants/campaignFilters';
import ListStatus from '../../../components/common/ListStatus';
import Pagination from '../../../components/common/Pagination';
import SearchInput from '../../../components/common/SearchInput';
import { useFetch } from '../../../hooks/useFetch';
import { useSearchPaging } from '../../../hooks/useSearchPaging';
import { getCampaigns } from '../../../services/campaign.service';
import { getHospitalOptions } from '../../../services/medicalRequest.service';
import './Campaigns.css';
import '../../../components/campaign/CampaignExtras.css';

const PAGE_SIZE = 12;

// User: every patient whose request was approved (verified by the hospital), with search, filters and sort
function Campaigns() {
  const { page, setPage, search, setSearch, debouncedSearch } = useSearchPaging();
  const [filters, setFilters] = useState<FilterValues>(DEFAULT_FILTERS);
  const hospitals = useFetch(getHospitalOptions, 'hospital-options-filter');

  const changeFilter = (field: keyof FilterValues, value: string) => {
    setFilters((previous) => ({ ...previous, [field]: value }));
    setPage(1); // a new filter starts again from page 1
  };

  const campaigns = useFetch(
    () => getCampaigns(page, PAGE_SIZE, { search: debouncedSearch, ...filters }),
    `${page}|${debouncedSearch}|${JSON.stringify(filters)}`,
  );
  const list = campaigns.data?.data ?? [];
  const total = campaigns.data?.pagination.total ?? 0;
  const totalPages = Math.max(campaigns.data?.pagination.totalPages ?? 1, 1);
  const filtering = Boolean(debouncedSearch) || JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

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

      <CampaignFilters values={filters} hospitals={hospitals.data ?? []} onChange={changeFilter}
        onReset={() => { setFilters(DEFAULT_FILTERS); setPage(1); }} />

      <ListStatus
        className="ud-empty"
        error={campaigns.error}
        loading={campaigns.loading && !campaigns.data}
        isEmpty={Boolean(campaigns.data) && list.length === 0}
        loadingText="Loading patients..."
        emptyText={filtering ? 'No patients match your search or filters.' : 'No verified patients yet.'}
      />

      {list.length > 0 && <p className="cf-count">{total} patient{total === 1 ? '' : 's'} found</p>}

      <div className="cp-grid">
        {list.map((campaign) => <CampaignCard key={campaign._id} campaign={campaign} />)}
      </div>

      <Pagination className="cp-pagination" page={page} totalPages={totalPages}
        disabled={campaigns.loading} onPageChange={setPage} />
    </UserLayout>
  );
}

export default Campaigns;