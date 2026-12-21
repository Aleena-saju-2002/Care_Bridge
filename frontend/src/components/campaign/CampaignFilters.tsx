import Button from '../common/Button';
import { DEFAULT_FILTERS, SORT_OPTIONS, URGENCY_OPTIONS } from '../../constants/campaignFilters';
import type { FilterValues } from '../../constants/campaignFilters';
import { TREATMENT_OPTIONS } from '../../pages/user/medical/medicalForm';
import './CampaignExtras.css';

// Only the fields the dropdown needs
interface HospitalChoice {
  _id: string;
  hospitalName: string;
  city?: string;
}

interface Props {
  values: FilterValues;
  hospitals: HospitalChoice[];
  onChange: (field: keyof FilterValues, value: string) => void;
  onReset: () => void;
}

// Row of dropdowns above the campaign list
export default function CampaignFilters({ values, hospitals, onChange, onReset }: Props) {
  const changed = JSON.stringify(values) !== JSON.stringify(DEFAULT_FILTERS);

  return (
    <div className="cf-bar">
      <select className="cf-select" aria-label="Treatment type" value={values.treatmentType}
        onChange={(event) => onChange('treatmentType', event.target.value)}>
        <option value="">All treatments</option>
        {TREATMENT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>

      <select className="cf-select" aria-label="Hospital" value={values.hospitalId}
        onChange={(event) => onChange('hospitalId', event.target.value)}>
        <option value="">All hospitals</option>
        {hospitals.map((hospital) => (
          <option key={hospital._id} value={hospital._id}>
            {hospital.hospitalName}{hospital.city ? ` — ${hospital.city}` : ''}
          </option>
        ))}
      </select>

      <select className="cf-select" aria-label="Urgency" value={values.urgency}
        onChange={(event) => onChange('urgency', event.target.value)}>
        <option value="">Any urgency</option>
        {URGENCY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>

      <select className="cf-select" aria-label="Sort by" value={values.sort}
        onChange={(event) => onChange('sort', event.target.value)}>
        {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>

      {changed && <Button variant="secondary" size="sm" className="cf-reset" onClick={onReset}>Reset</Button>}
    </div>
  );
}