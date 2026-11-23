import { useEffect, useState } from 'react';
import Button from './Button';
import './ReasonModal.css';

interface ReasonModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  loading?: boolean;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
}

// Like ConfirmModal, but asks for a written reason first (used to reject a hospital).
export default function ReasonModal({
  isOpen, title, message, confirmText = 'Reject', loading = false, onConfirm, onCancel,
}: ReasonModalProps) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const close = () => {
    setReason('');
    setError('');
    onCancel();
  };

  const submit = () => {
    if (!reason.trim()) return setError('Please write a reason.');
    onConfirm(reason.trim());
    setReason('');
  };

  return (
    <div className="cb-modal-backdrop" onClick={close} role="presentation">
      <div className="cb-modal" role="dialog" aria-modal="true" aria-labelledby="reason-modal-title"
        onClick={(event) => event.stopPropagation()}>
        <h3 id="reason-modal-title">{title}</h3>
        <p>{message}</p>

        <label htmlFor="reason-text" className="reason-label">Reason</label>
        <textarea
          id="reason-text"
          className="reason-textarea"
          rows={4}
          maxLength={500}
          placeholder="Explain what is wrong or missing"
          value={reason}
          onChange={(event) => {
            setReason(event.target.value);
            setError('');
          }}
        />
        {error && <span className="cb-field-error">{error}</span>}

        <div className="cb-modal-actions">
          <Button variant="secondary" onClick={close} disabled={loading}>Cancel</Button>
          <Button variant="danger" onClick={submit} loading={loading}>{confirmText}</Button>
        </div>
      </div>
    </div>
  );
}