import type { InputHTMLAttributes } from 'react';

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
}

export default function FormInput({ id, label, error, ...rest }: FormInputProps) {
  return (
    <div className='cb-field'>
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-invalid={Boolean(error)} {...rest} />
      {error && <span className='cb-field-error'>{error}</span>}
    </div>
  );
}