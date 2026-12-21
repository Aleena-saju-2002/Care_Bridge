import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'react-toastify';
import Button from '../common/Button';
import TextAreaField from '../common/TextAreaField';
import { postUpdate } from '../../services/campaignUpdate.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './Updates.css';

const MAX_PHOTOS = 4;
const MAX_MB = 10;
const MIN_CHARS = 5;
const MAX_CHARS = 1500;
const IMAGE_TYPES = ['image/jpeg', 'image/png'];

// Small preview of a chosen photo (the temporary URL is freed when it is removed)
function Thumb({ file, onRemove }: { file: File; onRemove: () => void }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(file);
    if (ref.current) ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div className="up-preview">
      <img ref={ref} alt={file.name} />
      <button type="button" aria-label={`Remove ${file.name}`} onClick={onRemove}>×</button>
    </div>
  );
}

interface Props {
  requestId: string;
  onPosted: () => void;
}

// Patient: write an update and attach up to 4 photos
export default function UpdateComposer({ requestId, onPosted }: Props) {
  const [message, setMessage] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [posting, setPosting] = useState(false);

  const choose = (list: FileList | null) => {
    if (!list) return;
    const next = [...photos];
    for (const file of Array.from(list)) {
      if (!IMAGE_TYPES.includes(file.type)) return void setError('Photos must be JPG or PNG.');
      if (file.size > MAX_MB * 1024 * 1024) return void setError(`Each photo must be ${MAX_MB} MB or smaller.`);
      if (next.length >= MAX_PHOTOS) return void setError(`You can add at most ${MAX_PHOTOS} photos.`);
      next.push(file);
    }
    setError('');
    setPhotos(next);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = message.trim();
    if (text.length < MIN_CHARS || text.length > MAX_CHARS) {
      return void setError(`Update must be ${MIN_CHARS}-${MAX_CHARS} characters.`);
    }
    try {
      setPosting(true);
      const result = await postUpdate(requestId, text, photos);
      toast.success(result.message);
      setMessage('');
      setPhotos([]);
      setError('');
      onPosted();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPosting(false);
    }
  };

  return (
    <form className="mc-card up-composer" onSubmit={(event) => void submit(event)} noValidate>
      <h2>Post an update</h2>
      <TextAreaField
        id="update-message"
        label="What is new?"
        rows={4}
        maxLength={MAX_CHARS}
        placeholder="Share treatment progress, thank donors, or explain how the money is used..."
        value={message}
        error={error}
        hint={`${message.trim().length} / ${MAX_CHARS} characters`}
        onChange={(event) => { setMessage(event.target.value); setError(''); }}
      />

      {photos.length > 0 && (
        <div className="up-previews">
          {photos.map((file, index) => (
            <Thumb key={`${file.name}-${index}`} file={file} onRemove={() => setPhotos(photos.filter((_, i) => i !== index))} />
          ))}
        </div>
      )}

      <div className="up-actions">
        <label className={`cb-btn cb-btn-secondary cb-btn-sm ${photos.length >= MAX_PHOTOS ? 'is-disabled' : ''}`}>
          📷 Add photos ({photos.length}/{MAX_PHOTOS})
          <input type="file" accept=".jpg,.jpeg,.png" multiple hidden disabled={photos.length >= MAX_PHOTOS || posting}
            onChange={(event) => { choose(event.target.files); event.target.value = ''; }} />
        </label>
        <Button type="submit" loading={posting} loadingText="Posting...">Post update</Button>
      </div>
    </form>
  );
}