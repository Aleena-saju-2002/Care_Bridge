import FormInput from '../../../components/common/FormInput';
import SelectField from '../../../components/common/SelectField';
import TextAreaField from '../../../components/common/TextAreaField';
import type { HospitalOption } from '../../../services/medicalRequest.service';
import { URGENCY_OPTIONS } from '../../../constants/campaignFilters';
import {
  BLOOD_GROUP_OPTIONS,
  GENDER_OPTIONS,
  LIMITS,
  TREATMENT_OPTIONS,
  todayString,
} from './medicalForm';
import type { FieldName, FormErrors, MedicalFormValues } from './medicalForm';

interface Props {
  values: MedicalFormValues;
  errors: FormErrors;
  hospitals: HospitalOption[];
  hospitalsLoading: boolean;
  onChange: (field: FieldName, value: string) => void;
}

// Step 1: Personal & Medical Information
export default function StepPersonal({ values, errors, hospitals, hospitalsLoading, onChange }: Props) {
  const today = todayString();
  const text = (field: FieldName) => ({
    value: String(values[field]),
    error: errors[field],
    onChange: (event: { target: { value: string } }) => onChange(field, event.target.value),
  });
  const hospitalOptions = hospitals.map((h) => ({ value: h._id, label: `${h.hospitalName} — ${h.city}` }));

  return (
    <>
      <section className="mr-card">
        <h2>Personal Information</h2>
        <div className="mr-grid">
          <FormInput id="patientName" label="Full Name *" placeholder="Enter full name" autoComplete="name" {...text('patientName')} />
          <FormInput id="dateOfBirth" label="Date of Birth *" type="date" max={today} {...text('dateOfBirth')} />
          <SelectField id="gender" label="Gender *" placeholder="Select Gender" options={GENDER_OPTIONS} {...text('gender')} />
          <SelectField id="bloodGroup" label="Blood Group (Optional)" placeholder="Select Blood Group" options={BLOOD_GROUP_OPTIONS} {...text('bloodGroup')} />
          <FormInput id="phone" label="Phone Number *" type="tel" placeholder="98765 43210" autoComplete="tel" {...text('phone')} />
          <FormInput id="email" label="Email Address *" type="email" placeholder="name@example.com" autoComplete="email" {...text('email')} />
          <div className="mr-span-2">
            <FormInput id="address" label="Address *" placeholder="Street Address" autoComplete="street-address" {...text('address')} />
          </div>
        </div>
        <div className="mr-grid mr-grid--3">
          <FormInput id="city" label="City *" placeholder="City" autoComplete="address-level2" {...text('city')} />
          <FormInput id="state" label="State *" placeholder="State" autoComplete="address-level1" {...text('state')} />
          <FormInput id="pincode" label="Pincode *" placeholder="6-digit pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" {...text('pincode')} />
        </div>
      </section>

      <section className="mr-card">
        <h2>Medical Information</h2>
        <div className="mr-grid">
          <div className="mr-span-2">
            <FormInput id="medicalCondition" label="Disease / Medical Condition *" placeholder="e.g. Acute Lymphoblastic Leukemia" {...text('medicalCondition')} />
          </div>
          <FormInput id="diagnosisDate" label="Diagnosis Date *" type="date" max={today} min={values.dateOfBirth || undefined} {...text('diagnosisDate')} />
          <SelectField id="treatmentType" label="Treatment Type *" placeholder="Select Treatment Type" options={TREATMENT_OPTIONS} {...text('treatmentType')} />
                    <SelectField id="urgency" label="How urgent is the treatment? *" placeholder="Select urgency" options={URGENCY_OPTIONS} {...text('urgency')} />
          <div className="mr-span-2">
            <SelectField
              id="hospitalId"
              label="Hospital *"
              placeholder={hospitalsLoading ? 'Loading hospitals...' : hospitals.length ? 'Select Registered Hospital' : 'No verified hospitals yet'}
              options={hospitalOptions}
              disabled={hospitalsLoading}
              {...text('hospitalId')}
            />
          </div>
          <FormInput id="doctorName" label="Treating Doctor Name (Optional)" placeholder="Dr. Smith" {...text('doctorName')} />
          <FormInput id="treatmentDate" label="Expected Surgery / Treatment Date" type="date" min={values.diagnosisDate || undefined} {...text('treatmentDate')} />
          <div className="mr-span-2">
            <TextAreaField
              id="medicalDescription"
              label="Medical Description *"
              rows={5}
              maxLength={LIMITS.DESCRIPTION_MAX}
              placeholder="Briefly describe the medical history, current situation, and reason for requiring financial assistance..."
              hint={`${values.medicalDescription.trim().length} / ${LIMITS.DESCRIPTION_MAX} characters (minimum ${LIMITS.DESCRIPTION_MIN})`}
              {...text('medicalDescription')}
            />
          </div>
        </div>
      </section>
    </>
  );
}