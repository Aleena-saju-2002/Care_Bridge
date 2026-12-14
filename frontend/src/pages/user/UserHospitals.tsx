import UserLayout from '../../components/user/UserLayout';
import ListStatus from '../../components/common/ListStatus';
import Pagination from '../../components/common/Pagination';
import SearchInput from '../../components/common/SearchInput';
import { useFetch } from '../../hooks/useFetch';
import { useSearchPaging } from '../../hooks/useSearchPaging';
import { getVerifiedHospitals } from '../../services/hospital.service';
import type { VerifiedHospital } from '../../services/hospital.service';
import './UserHospitals.css';

const PAGE_SIZE = 12;

// Only open http/https links (the website was typed by the hospital)
const websiteUrl = (website: string) => (/^https?:\/\//i.test(website) ? website : `https://${website}`);
const websiteLabel = (website: string) => website.replace(/^https?:\/\//i, '').replace(/\/$/, '');

function HospitalCard({ hospital }: { hospital: VerifiedHospital }) {
  return (
    <article className="uh-card">
      <div className="uh-card-head">
        <div className="uh-icon" aria-hidden="true">🏥</div>
        <div>
          <h3>{hospital.hospitalName}</h3>
          <span className="cb-badge cb-badge--success">✓ Verified</span>
        </div>
      </div>

      <p className="uh-address">
        {hospital.address}, {hospital.city}
        <br />
        {hospital.district}, {hospital.state} – {hospital.pincode}
      </p>

      <ul className="uh-info">
        <li>
          <span>📞</span>
          <a href={`tel:${hospital.phone.replace(/[^\d+]/g, '')}`}>{hospital.phone}</a>
        </li>
        {hospital.website && (
          <li>
            <span>🌐</span>
            <a href={websiteUrl(hospital.website)} target="_blank" rel="noopener noreferrer">
              {websiteLabel(hospital.website)}
            </a>
          </li>
        )}
        {hospital.yearEstablished > 0 && (
          <li>
            <span>📅</span>
            Since {hospital.yearEstablished}
          </li>
        )}
      </ul>
    </article>
  );
}

// User: list of hospitals approved by the admin
function UserHospitals() {
  const { page, setPage, search, setSearch, debouncedSearch } = useSearchPaging();

  const hospitals = useFetch(
    () => getVerifiedHospitals(page, PAGE_SIZE, debouncedSearch),
    `${page}|${debouncedSearch}`,
  );
  const list = hospitals.data?.data ?? [];
  const total = hospitals.data?.pagination.total ?? 0;
  const totalPages = Math.max(hospitals.data?.pagination.totalPages ?? 1, 1);

  return (
    <UserLayout>
      <div className="uh-header">
        <div>
          <h1>Verified hospitals</h1>
          <p>Every hospital here was checked and approved by the CareBridge team.</p>
        </div>
        <SearchInput className="uh-search" placeholder="Search by name, city, district or state"
          value={search} onChange={setSearch} />
      </div>

      <ListStatus
        className="ud-empty"
        error={hospitals.error}
        loading={hospitals.loading && !hospitals.data}
        isEmpty={Boolean(hospitals.data) && list.length === 0}
        loadingText="Loading hospitals..."
        emptyText={debouncedSearch ? `No verified hospitals match “${debouncedSearch}”.` : 'No verified hospitals yet.'}
      />

      {list.length > 0 && (
        <>
          <p className="uh-count">{total} hospital{total === 1 ? '' : 's'} found</p>
          <div className="uh-grid">
            {list.map((hospital) => (
              <HospitalCard key={hospital._id} hospital={hospital} />
            ))}
          </div>
        </>
      )}

      <Pagination className="uh-pagination" page={page} totalPages={totalPages}
        disabled={hospitals.loading} onPageChange={setPage} />
    </UserLayout>
  );
}

export default UserHospitals;