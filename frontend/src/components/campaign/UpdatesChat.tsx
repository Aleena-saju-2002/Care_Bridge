import { useState } from 'react';
import Button from '../common/Button';
import ChatBubble from './ChatBubble';
import { useFetch } from '../../hooks/useFetch';
import { getCampaignUpdates } from '../../services/campaignUpdate.service';
import './Chat.css';

const PAGE_SIZE = 10;

const dayLabel = (value: string): string => {
  const date = new Date(value);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
};

interface ChunkProps {
  campaignId: string;
  page: number;
  isTop: boolean; // the oldest page shown: it owns the "Load earlier" button
  readOnly: boolean;
  onLoadEarlier: () => void;
}

// One page of updates, shown oldest first (the server sends newest first)
function ChatChunk({ campaignId, page, isTop, readOnly, onLoadEarlier }: ChunkProps) {
  const chunk = useFetch(() => getCampaignUpdates(campaignId, page, PAGE_SIZE), `${campaignId}|${page}`);
  const items = [...(chunk.data?.data ?? [])].reverse();
  const totalPages = chunk.data?.pagination.totalPages ?? 1;

  return (
    <>
      {isTop && page < totalPages && (
        <div className="chat-earlier">
          <Button variant="secondary" size="sm" onClick={onLoadEarlier}>↑ Load earlier updates</Button>
        </div>
      )}

      {chunk.loading && !chunk.data && <div className="chat-empty">Loading updates...</div>}
      {chunk.error && <div className="cb-alert">{chunk.error}</div>}

      {page === 1 && chunk.data && items.length === 0 && (
        <div className="chat-empty">
          💬 No updates yet.
          <br />
          When the patient shares progress, it will appear here, and you can react to it.
        </div>
      )}

      {items.map((update, index) => {
        const showDay = index === 0 || dayLabel(update.createdAt) !== dayLabel(items[index - 1].createdAt);
        return (
          <div key={update._id} style={{ display: 'contents' }}>
            {showDay && <span className="chat-day">{dayLabel(update.createdAt)}</span>}
            <ChatBubble campaignId={campaignId} update={update} readOnly={readOnly} />
          </div>
        );
      })}
    </>
  );
}

interface Props {
  campaignId: string;
  readOnly?: boolean;
}

// The chat: updates from the patient, oldest at the top, newest at the bottom
export default function UpdatesChat({ campaignId, readOnly = false }: Props) {
  const [pages, setPages] = useState(1);
  const pageNumbers = Array.from({ length: pages }, (_, index) => pages - index); // oldest page first

  return (
    <div className="chat-thread">
      {pageNumbers.map((page) => (
        <ChatChunk
          key={page}
          campaignId={campaignId}
          page={page}
          isTop={page === pages}
          readOnly={readOnly}
          onLoadEarlier={() => setPages((count) => count + 1)}
        />
      ))}
    </div>
  );
}