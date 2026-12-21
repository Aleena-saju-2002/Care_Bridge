import { useEffect, useRef } from 'react';
import FormInput from '../../../components/common/FormInput';
import TextAreaField from '../../../components/common/TextAreaField';
import { LIMITS, countWords, formatRupees, maxDeadlineString, toAmount, todayString } from './medicalForm';
import type { FieldName, FormErrors, MedicalFiles, MedicalFormValues } from './medicalForm';

interface Props {
  values: MedicalFormValues;
  files: MedicalFiles;
  errors: FormErrors;
  hospitalName: string;
  onChange: (field: FieldName, value: string | boolean) => void;
}

const NEXT_STEPS = [
  { title: 'Application Submitted', text: 'Your request is saved and sent to the hospital.' },
  { title: 'Hospital Verification', text: 'We verify medical details directly with the hospital.' },
  { title: 'Track Status', text: 'Follow the status in "My Medical Requests".' },
  { title: 'Campaign Published', text: 'After approval, donors can see and support your campaign.' },
];

// Shows a chosen image file. The temporary URL is made and freed in the same effect,
// so it also works in React StrictMode (which runs effects twice in development).
function FileImage({ file, alt }: { file: File; alt: string }) {
  const imageRef = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (imageRef.current) imageRef.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <img ref={imageRef} alt={alt} />;
}

// Step 3: Campaign details, live preview and declaration
export default function StepReview({ values, files, errors, hospitalName, onChange }: Props) {
  const words = countWords(values.campaignStory);
  const storyReady = words >= LIMITS.STORY_MIN_WORDS;

  const sections = [
    { label: 'Personal Info', done: true },
    { label: 'Medical Info', done: true },
    { label: 'Financial Info', done: true },
    { label: 'Documents Uploaded', done: true },
    {
      label: storyReady && values.campaignTitle.trim() ? 'Campaign Details' : 'Campaign Details (pending completion)',
      done: storyReady && Boolean(values.campaignTitle.trim()),
    },
  ];

  return (
    <div className="mr-review">
      <div className="mr-review-main">
        <section className="mr-card">
          <h2>Campaign Details</h2>
          <FormInput
            id="campaignTitle"
            label="Campaign Title *"
            placeholder="e.g., Help Rahul Kumar Undergo Heart Surgery"
            maxLength={LIMITS.TITLE_MAX}
            value={values.campaignTitle}
            error={errors.campaignTitle}
            onChange={(event) => onChange('campaignTitle', event.target.value)}
          />
          <TextAreaField
            id="campaignStory"
            label="Tell Your Story *"
            rows={12}
            placeholder="Describe the patient's condition, treatment, financial challenges, and how donations will help."
            value={values.campaignStory}
            error={errors.campaignStory}
            hint={
              <span className={storyReady ? 'mr-ok' : undefined}>
                {words} / {LIMITS.STORY_MIN_WORDS} words minimum
              </span>
            }
            onChange={(event) => onChange('campaignStory', event.target.value)}
          />
          <FormInput
            id="deadline"
            label="Fundraising deadline (optional)"
            type="date"
            min={todayString()}
            max={maxDeadlineString()}
            value={values.deadline}
            error={errors.deadline}
            onChange={(event) => onChange('deadline', event.target.value)}
          />
        </section>

        <section className="mr-card">
          <h2>Review & Declaration</h2>
          <div className="mr-review-grid">
            <div>
              <h3 className="mr-subtitle">Completed Sections</h3>
              <ul className="mr-checklist">
                {sections.map((section) => (
                  <li key={section.label} className={section.done ? 'mr-checklist--done' : ''}>
                    <span aria-hidden="true">{section.done ? '✓' : '○'}</span> {section.label}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mr-subtitle">What happens next?</h3>
              <ol className="mr-timeline">
                {NEXT_STEPS.map((step) => (
                  <li key={step.title}>
                    <strong>{step.title}</strong>
                    <small>{step.text}</small>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <label className={`mr-declaration ${errors.declarationAccepted ? 'mr-declaration--error' : ''}`}>
            <input
              type="checkbox"
              checked={values.declarationAccepted}
              aria-invalid={Boolean(errors.declarationAccepted)}
              onChange={(event) => onChange('declarationAccepted', event.target.checked)}
            />
            <span>
              I confirm that all information and uploaded documents are true and accurate. I understand that
              CareBridge will verify these details with the hospital before publishing the campaign.
            </span>
          </label>
          {errors.declarationAccepted && <span className="cb-field-error">{errors.declarationAccepted}</span>}
        </section>
      </div>

      <aside className="mr-preview" aria-label="Live preview">
        <span className="mr-preview-tag">LIVE PREVIEW</span>
        <div className="mr-preview-card">
          <div className="mr-preview-photo">
            {files.patientPhoto ? <FileImage file={files.patientPhoto} alt="Patient" /> : <span aria-hidden="true">🧑</span>}
            <span className="cb-badge cb-badge--warning mr-preview-badge">Medical Review Pending</span>
          </div>
          <div className="mr-preview-body">
            <h3>{values.campaignTitle.trim() || 'Your campaign title'}</h3>
            <p className="mr-preview-story">{values.campaignStory.trim() || "Start writing the patient's story here..."}</p>
            <dl className="mr-preview-facts">
              <div><dt>Patient</dt><dd>{values.patientName || '—'}</dd></div>
              <div><dt>Hospital</dt><dd>{hospitalName || '—'}</dd></div>
              <div><dt>Diagnosis</dt><dd>{values.medicalCondition || '—'}</dd></div>
            </dl>
            <div className="mr-preview-progress" aria-hidden="true"><span /></div>
            <div className="mr-preview-amounts">
              <div><small>Goal Amount</small><strong>{formatRupees(toAmount(values.fundraisingGoal))}</strong></div>
              <div><small>Raised</small><strong>{formatRupees(0)}</strong></div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}