import type { SelectHTMLAttributes } from 'react';
import './SelectField.css';

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  placeholder: string;
  options: readonly { value: string; label: string }[];
  error?: string;
}

// A <select> that looks like FormInput (same cb-field styles)
export default function SelectField({ id, label, placeholder, options, error, ...rest }: SelectFieldProps) {
  return (
    <div className="cb-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} aria-invalid={Boolean(error)} {...rest}>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="cb-field-error">{error}</span>}
    </div>
  );
}