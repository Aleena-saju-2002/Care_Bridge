import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import AuthImage from '../common/AuthImage';
import ReactionBar from './ReactionBar';
import { getUpdatePhoto, reactToUpdate } from '../../services/campaignUpdate.service';
import type { CampaignUpdate, ReactionKey } from '../../services/campaignUpdate.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './Updates.css';
import './Chat.css';

const timeOf = (value: string) =>
  new Date(value).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

interface Props {
  campaignId: string;
  update: CampaignUpdate;
  readOnly?: boolean; // the patient sees the numbers but cannot react
}

// One message from the patient: photos, text, time, and the emoji reactions under it
export default function ChatBubble({ campaignId, update, readOnly = false }: Props) {
  const [state, setState] = useState(update);
  const [busy, setBusy] = useState(false);
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);

  // Esc closes the full-size photo
  useEffect(() => {
    if (openPhoto === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenPhoto(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openPhoto]);

  const react = async (key: ReactionKey) => {
    const next = state.myReaction === key ? null : key; // tapping the same emoji again removes it
    const previous = state;

    // Optimistic: the numbers change at once, the server answer then replaces them
    const counts = { ...state.reactions };
    if (state.myReaction) counts[state.myReaction] -= 1;
    if (next) counts[next] += 1;
    setState({ ...state, reactions: counts, myReaction: next });

    try {
      setBusy(true);
      setState(await reactToUpdate(campaignId, update._id, next));
    } catch (error) {
      setState(previous); // undo
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const count = Math.min(state.photoCount, 4);

  return (
    <div className="chat-row">
      <div className="chat-bubble">
        <span className="chat-sender">Patient</span>

        {count > 0 && (
          <div className={`chat-photos chat-photos--${count}`}>
            {Array.from({ length: count }, (_, index) => (
              <button key={index} type="button" className="chat-photo" aria-label={`Open photo ${index + 1}`}
                onClick={() => setOpenPhoto(index)}>
                <AuthImage
                  load={() => getUpdatePhoto(campaignId, state._id, index)}
                  cacheKey={`${state._id}-${index}`}
                  alt={`Update photo ${index + 1}`}
                  fallback={<span aria-hidden="true">🖼️</span>}
                />
              </button>
            ))}
          </div>
        )}

        <p className="chat-text">{state.message}</p>
        <span className="chat-time">{timeOf(state.createdAt)}</span>
      </div>

      <ReactionBar counts={state.reactions} mine={state.myReaction} busy={busy} readOnly={readOnly}
        onReact={(key) => void react(key)} />

      {openPhoto !== null && (
        <div className="chat-lightbox" role="dialog" aria-modal="true" onClick={() => setOpenPhoto(null)}>
          <button type="button" className="chat-lightbox-close" aria-label="Close photo">×</button>
          <div className="chat-lightbox-image">
            <AuthImage
              load={() => getUpdatePhoto(campaignId, state._id, openPhoto)}
              cacheKey={`${state._id}-${openPhoto}-full`}
              alt={`Update photo ${openPhoto + 1}`}
              fallback={<span aria-hidden="true">Loading...</span>}
            />
          </div>
        </div>
      )}
    </div>
  );
}