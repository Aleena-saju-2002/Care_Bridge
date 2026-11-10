import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'md' | 'sm';
  fullWidth?: boolean;
}

export default function Button({
  loading = false,
  loadingText = 'Please wait...',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  children,
  disabled,
  className = '',
  ...rest
}: ButtonProps) {
  const classes = [
    'cb-btn',
    `cb-btn-${variant}`,
    size === 'sm' ? 'cb-btn-sm' : '',
    fullWidth ? 'cb-btn-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button {...rest} className={classes} disabled={disabled || loading}>
      {loading ? loadingText : children}
    </button>
  );
}