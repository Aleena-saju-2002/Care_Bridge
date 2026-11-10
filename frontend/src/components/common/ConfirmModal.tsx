  import { useEffect } from 'react';
  import Button from './Button';

  interface ConfirmModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
  }

  export default function ConfirmModal({
    isOpen, title, message, confirmText = 'Confirm', cancelText = 'Cancel',
    danger = false, loading = false, onConfirm, onCancel,
  }: ConfirmModalProps) {
    useEffect(() => {
      if (!isOpen) return;
      const onKey = (event: KeyboardEvent) => {
        if (event.key === 'Escape') onCancel();
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, onCancel]);

    if (!isOpen) return null;

    return (
      <div className='cb-modal-backdrop' onClick={onCancel} role='presentation'>
        <div
          className='cb-modal'
          role='dialog'
          aria-modal='true'
          aria-labelledby='cb-modal-title'
          onClick={(event) => event.stopPropagation()}
        >
          <h3 id='cb-modal-title'>{title}</h3>
          <p>{message}</p>
          <div className='cb-modal-actions'>
            <Button variant='secondary' onClick={onCancel} disabled={loading}>{cancelText}</Button>
            <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>{confirmText}</Button>
          </div>
        </div>
      </div>
    );
  }