import { DOCUMENTS, amountStillNeeded, formatRupees, toAmount } from './medicalForm';
import type { DocumentField, FieldName, FormErrors, MedicalFiles, MedicalFormValues } from './medicalForm';
import { FileField, MoneyField } from './FormParts';

interface Props {
  values: MedicalFormValues;
  files: MedicalFiles;
  errors: FormErrors;
  onChange: (field: FieldName, value: string) => void;
  onFile: (field: DocumentField, file: File | undefined) => void;
}

// Step 2: Financial details + documents
export default function StepFinancial({ values, files, errors, onChange, onFile }: Props) {
  const money = (field: FieldName) => ({
    value: String(values[field]),
    error: errors[field],
    onChange: (event: { target: { value: string } }) => onChange(field, event.target.value),
  });
  const stillNeeded = amountStillNeeded(values);
  const showNeeded = toAmount(values.estimatedTreatmentCost) > 0 && stillNeeded > 0;

  const requiredDocs = DOCUMENTS.filter((doc) => doc.required);
  const optionalDocs = DOCUMENTS.filter((doc) => !doc.required);
  const fileBox = (doc: (typeof DOCUMENTS)[number]) => (
    <FileField
      key={doc.field}
      doc={doc}
      file={files[doc.field]}
      error={errors[doc.field]}
      onSelect={(file) => onFile(doc.field, file)}
      onRemove={() => onFile(doc.field, undefined)}
    />
  );

  return (
    <>
      <section className="mr-card">
        <h2>Financial Information</h2>
        <div className="mr-grid">
          <MoneyField id="estimatedTreatmentCost" label="Estimated Treatment Cost *" {...money('estimatedTreatmentCost')} />
          <MoneyField id="insuranceCoverage" label="Insurance Coverage" optional {...money('insuranceCoverage')} />
          <MoneyField id="familyContribution" label="Family Contribution" optional {...money('familyContribution')} />
          <MoneyField id="fundraisingGoal" label="Fundraising Goal *" {...money('fundraisingGoal')} />
        </div>
        {showNeeded && (
          <p className="mr-needed">
            Amount still needed: <strong>{formatRupees(stillNeeded)}</strong>
            <button type="button" className="mr-link-btn" onClick={() => onChange('fundraisingGoal', String(stillNeeded))}>
              Use as goal
            </button>
          </p>
        )}
        <p className="mr-info">
          The fundraising goal is the amount you want to raise through CareBridge. It can be at most the
          treatment cost minus insurance and family contribution, and it is shown publicly after hospital approval.
        </p>
      </section>

      <section className="mr-card">
        <div className="mr-card-head">
          <h2>Upload Documents</h2>
          <span className="mr-muted">Max 10 MB per file</span>
        </div>
        <h3 className="mr-subtitle">Required Documents</h3>
        <div className="mr-files">{requiredDocs.map(fileBox)}</div>
        <h3 className="mr-subtitle">Optional Documents</h3>
        <div className="mr-files">{optionalDocs.map(fileBox)}</div>
      </section>
    </>
  );
}