import { useState } from 'react';
import { toast } from 'react-toastify';
import ConfirmModal from '../common/ConfirmModal';
import ListStatus from '../common/ListStatus';
import Pagination from '../common/Pagination';
import UpdateCard from './UpdateCard';
import { useFetch } from '../../hooks/useFetch';
import { deleteUpdate, getCampaignUpdates } from '../../services/campaignUpdate.service';
import type { CampaignUpdate } from '../../services/campaignUpdate.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import './Updates.css';

const PAGE_SIZE = 5;

interface Props {
  campaignId: string; // for the patient this is the request id
  canManage?: boolean;
}

// The one-way feed: updates posted by the patient, newest first (donors read and react)
export default function UpdatesFeed({ campaignId, canManage = false }: Props) {
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<CampaignUpdate | null>(null);
  const [deleting, setDeleting] = useState(false);

  const feed = useFetch(() => getCampaignUpdates(campaignId, page, PAGE_SIZE), `${campaignId}|${page}`);
  const list = feed.data?.data ?? [];
  const totalPages = Math.max(feed.data?.pagination.totalPages ?? 1, 1);

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      setDeleting(true);
      toast.success((await deleteUpdate(campaignId, toDelete._id)).message);
      setToDelete(null);
      feed.reload();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="up-section">
      <h2>Updates from the patient</h2>

      <ListStatus
        className="up-empty"
        error={feed.error}
        loading={feed.loading && !feed.data}
        isEmpty={Boolean(feed.data) && list.length === 0}
        loadingText="Loading updates..."
        emptyText="No updates yet. The patient will share progress here."
      />

      <div className="up-list">
        {list.map((update) => (
          <UpdateCard key={update._id} campaignId={campaignId} update={update} canManage={canManage} onDelete={setToDelete} />
        ))}
      </div>

      <Pagination className="up-pagination" page={page} totalPages={totalPages}
        disabled={feed.loading} onPageChange={setPage} />

      <ConfirmModal
        isOpen={toDelete !== null}
        title="Delete this update?"
        message="Donors will no longer see it, and its photos and reactions are removed."
        confirmText="Delete"
        danger
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}