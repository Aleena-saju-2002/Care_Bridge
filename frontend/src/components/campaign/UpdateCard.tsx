import { useState } from 'react';
import { toast } from 'react-toastify';
import AuthImage from '../common/AuthImage';
import Button from '../common/Button';
import ReactionBar from './ReactionBar';
import { getUpdatePhoto, reactToUpdate } from '../../services/campaignUpdate.service';
import type { CampaignUpdate, ReactionKey } from '../../services/campaignUpdate.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './Updates.css';

interface Props {
  campaignId: string;
  update: CampaignUpdate;
  canManage?: boolean; // the patient: can delete, cannot react
  onDelete?: (update: CampaignUpdate) => void;
}

const when = (value: string) =>
  new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

// One patient update: text, photos and the emoji reactions
export default function UpdateCard({ campaignId, update, canManage = false, onDelete }: Props) {
  const [state, setState] = useState(update);
  const [busy, setBusy] = useState(false);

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

  return (
    <article className="up-card">
      <div className="up-head">
        <strong>Update from the patient</strong>
        <span>{when(state.createdAt)}</span>
      </div>

      <p className="up-message">{state.message}</p>

      {state.photoCount > 0 && (
        <div className="up-photos">
          {Array.from({ length: state.photoCount }, (_, index) => (
            <div className="up-photo" key={index}>
              <AuthImage
                load={() => getUpdatePhoto(campaignId, state._id, index)}
                cacheKey={`${state._id}-${index}`}
                alt={`Update photo ${index + 1}`}
                fallback={<span aria-hidden="true">🖼️</span>}
              />
            </div>
          ))}
        </div>
      )}

      <ReactionBar counts={state.reactions} mine={state.myReaction} busy={busy} readOnly={canManage}
        onReact={(key) => void react(key)} />

      {canManage && onDelete && (
        <div className="up-actions">
          <span />
          <Button variant="danger" size="sm" onClick={() => onDelete(state)}>Delete update</Button>
        </div>
      )}
    </article>
  );
}