import type { ReactionKey } from '../services/campaignUpdate.service';

// The small emojis donors can use. To add one: add its key in the backend REACTIONS list too.
export const REACTION_OPTIONS: { key: ReactionKey; emoji: string; label: string }[] = [
  { key: 'love', emoji: '❤️', label: 'Love' },
  { key: 'like', emoji: '👍', label: 'Like' },
  { key: 'pray', emoji: '🙏', label: 'Praying' },
  { key: 'clap', emoji: '👏', label: 'Well done' },
  { key: 'sad', emoji: '😢', label: 'Sad' },
];