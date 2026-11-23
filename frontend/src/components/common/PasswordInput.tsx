import { useState } from 'react';
import type { InputHTMLAttributes } from 'react';

interface PasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  id: string;
  label: string;
  error?: string;
}

// A password field with a Show / Hide button. Use it for every password on the site.
export default function PasswordInput({ id, label, error, ...rest }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="cb-field">
      <label htmlFor={id}>{label}</label>
      <div className="cb-password">
        <input id={id} type={visible ? 'text' : 'password'} aria-invalid={Boolean(error)} {...rest} />
        <button
          type="button"
          className="cb-password-toggle"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? 'Hide password' : 'Show password'}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {error && <span className="cb-field-error">{error}</span>}
    </div>
  );
}