import type { ReactNode, TextareaHTMLAttributes } from 'react';
import './TextAreaField.css';

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode; // small text under the box, e.g. a word counter
}

// A <textarea> that looks like FormInput
export default function TextAreaField({ id, label, error, hint, ...rest }: TextAreaFieldProps) {
  return (
    <div className="cb-field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} className="cb-textarea" aria-invalid={Boolean(error)} {...rest} />
      {hint && <span className="cb-field-hint">{hint}</span>}
      {error && <span className="cb-field-error">{error}</span>}
    </div>
  );
}