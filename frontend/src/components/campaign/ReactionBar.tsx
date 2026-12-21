import { REACTION_OPTIONS } from '../../constants/reactions';
import type { ReactionKey } from '../../services/campaignUpdate.service';

interface Props {
  counts: Record<ReactionKey, number>;
  mine: ReactionKey | null;
  busy?: boolean;
  readOnly?: boolean; // the patient only sees the numbers
  onReact: (key: ReactionKey) => void;
}

// Row of small emoji buttons with a counter. The reaction of the logged-in user is highlighted.
export default function ReactionBar({ counts, mine, busy = false, readOnly = false, onReact }: Props) {
  const options = readOnly ? REACTION_OPTIONS.filter((option) => counts[option.key] > 0) : REACTION_OPTIONS;
  if (options.length === 0) return null;

  return (
    <div className="up-reactions" role="group" aria-label="Reactions">
      {options.map((option) => {
        const active = mine === option.key;
        const count = counts[option.key];
        return (
          <button
            key={option.key}
            type="button"
            className={`up-react ${active ? 'up-react--active' : ''}`}
            disabled={readOnly || busy}
            aria-pressed={active}
            aria-label={`${option.label}${count ? ` (${count})` : ''}`}
            title={option.label}
            onClick={() => onReact(option.key)}
          >
            <span aria-hidden="true">{option.emoji}</span>
            {count > 0 && <span className="up-react-count">{count}</span>}
          </button>
        );
      })}
    </div>
  );
}