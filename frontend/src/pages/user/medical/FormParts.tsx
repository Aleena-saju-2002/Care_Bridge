import type { InputHTMLAttributes } from 'react';
import { STEPS } from './medicalForm';
import type { DocumentInfo } from './medicalForm';

// Progress bar: 1 Personal Info — 2 Financials — 3 Review
export function Stepper({ current }: { current: number }) {
  return (
    <ol className="mr-stepper">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const state = number < current ? 'done' : number === current ? 'active' : 'todo';
        return (
          <li key={label} className={`mr-stepper-item mr-stepper-item--${state}`} aria-current={state === 'active' ? 'step' : undefined}>
            <span className="mr-stepper-dot">{state === 'done' ? '✓' : number}</span>
            <span className="mr-stepper-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

interface MoneyFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
}

// Number input with a ₹ sign in front
export function MoneyField({ id, label, optional, error, ...rest }: MoneyFieldProps) {
  return (
    <div className="cb-field">
      <label htmlFor={id}>
        {label} {optional && <span className="mr-optional">Optional</span>}
      </label>
      <div className="mr-money">
        <span aria-hidden="true">₹</span>
        <input id={id} type="number" inputMode="decimal" min="0" step="0.01" placeholder="0.00" aria-invalid={Boolean(error)} {...rest} />
      </div>
      {error && <span className="cb-field-error">{error}</span>}
    </div>
  );
}

interface FileFieldProps {
  doc: DocumentInfo;
  file?: File;
  error?: string;
  onSelect: (file: File) => void;
  onRemove: () => void;
}

// One upload box: shows the hint, or the chosen file name
export function FileField({ doc, file, error, onSelect, onRemove }: FileFieldProps) {
  const inputId = `file-${doc.field}`;
  return (
    <div className={`mr-file ${file ? 'mr-file--done' : ''} ${error ? 'mr-file--error' : ''}`} data-error={Boolean(error)}>
      <span className="mr-file-icon" aria-hidden="true">{file ? '✓' : '⬆'}</span>
      <div className="mr-file-text">
        <strong>{doc.label}{doc.required && ' *'}</strong>
        <small>{file ? file.name : doc.hint}</small>
      </div>
      <div className="mr-file-actions">
        <label htmlFor={inputId} className="cb-btn cb-btn-secondary cb-btn-sm">{file ? 'Change' : 'Upload'}</label>
        {file && (
          <button type="button" className="mr-link-btn" onClick={onRemove}>Remove</button>
        )}
      </div>
      <input
        id={inputId}
        type="file"
        className="mr-file-input"
        accept={doc.imageOnly ? '.jpg,.jpeg,.png' : '.pdf,.jpg,.jpeg,.png'}
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          event.target.value = ''; // lets the user pick the same file again
          if (chosen) onSelect(chosen);
        }}
      />
      {error && <span className="cb-field-error mr-file-error">{error}</span>}
    </div>
  );
}