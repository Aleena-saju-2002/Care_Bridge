import { useEffect, useState } from 'react';
import UserLayout from '../../components/user/UserLayout';
import Button from '../../components/common/Button';
import { useFetch } from '../../hooks/useFetch';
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
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Search 400 ms after the user stops typing
  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(id);
  }, [search]);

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
        <input
          className="uh-search"
          type="search"
          placeholder="Search by name, city, district or state"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {hospitals.error && <div className="cb-alert">{hospitals.error}</div>}
      {hospitals.loading && !hospitals.data && <div className="ud-empty">Loading hospitals...</div>}
      {hospitals.data && list.length === 0 && (
        <div className="ud-empty">
          {debouncedSearch ? `No verified hospitals match “${debouncedSearch}”.` : 'No verified hospitals yet.'}
        </div>
      )}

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

      {totalPages > 1 && (
        <div className="uh-pagination">
          <Button variant="secondary" size="sm" disabled={page <= 1 || hospitals.loading} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span>Page {page} of {totalPages}</span>
          <Button variant="secondary" size="sm" disabled={page >= totalPages || hospitals.loading} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </UserLayout>
  );
}

export default UserHospitals;