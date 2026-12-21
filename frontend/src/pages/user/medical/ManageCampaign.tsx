import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import UserLayout from '../../../components/user/UserLayout';
import Button from '../../../components/common/Button';
import FormInput from '../../../components/common/FormInput';
import TextAreaField from '../../../components/common/TextAreaField';
import StatusBadge from '../../../components/medical/StatusBadge';
import UpdateComposer from '../../../components/campaign/UpdateComposer';
import UpdatesFeed from '../../../components/campaign/UpdatesFeed';
import { useFetch } from '../../../hooks/useFetch';
import { ROUTES } from '../../../constants/routes';
import { REVIEW_STATUS_BADGE } from '../../../constants/medicalStatus';
import { editCampaign, getMyMedicalRequest } from '../../../services/medicalRequest.service';
import type { MyMedicalRequest } from '../../../services/medicalRequest.service';
import { deadlineLabel, formatRupees } from '../../../utils/format';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import { LIMITS, countWords, maxDeadlineString, todayString } from './medicalForm';
import '../../../components/campaign/Updates.css';
import ProgressBar from '../../../components/campaign/ProgressBar';

const STATUS_TEXT = {
  pending: 'Hospital review pending',
  approved: 'Live for donors',
  rejected: 'Rejected',
} as const;

interface FormProps {
  request: MyMedicalRequest;
  onSaved: () => void;
}

// Edit title, story, goal and deadline (the fields start from the saved values)
function CampaignEditForm({ request, onSaved }: FormProps) {
  const approved = request.status === 'approved';
  const stillNeeded = request.estimatedTreatmentCost - request.insuranceCoverage - request.familyContribution;
  const maxGoal = approved ? Math.min(stillNeeded, request.fundraisingGoal) : stillNeeded;
  const minDate = todayString();
  const maxDate = maxDeadlineString();

  const [title, setTitle] = useState(request.campaignTitle);
  const [story, setStory] = useState(request.campaignStory);
  const [goal, setGoal] = useState(String(request.fundraisingGoal));
  const [deadline, setDeadline] = useState(request.deadline ? request.deadline.slice(0, 10) : '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const validate = (): Record<string, string> => {
    const found: Record<string, string> = {};

    const cleanTitle = title.trim();
    if (cleanTitle.length < LIMITS.TITLE_MIN || cleanTitle.length > LIMITS.TITLE_MAX) {
      found.title = `Title must be ${LIMITS.TITLE_MIN}-${LIMITS.TITLE_MAX} characters.`;
    }

    const words = countWords(story);
    if (words < LIMITS.STORY_MIN_WORDS) found.story = `Please write at least ${LIMITS.STORY_MIN_WORDS} words.`;
    if (words > LIMITS.STORY_MAX_WORDS) found.story = `Please keep it under ${LIMITS.STORY_MAX_WORDS} words.`;

    const amount = Number(goal);
    if (!(amount > 0)) {
      found.goal = 'Enter your fundraising goal.';
    } else if (amount > maxGoal) {
      found.goal = approved
        ? `After approval the goal can only be lowered (now ${formatRupees(request.fundraisingGoal)}).`
        : `Cannot be more than the amount still needed (${formatRupees(stillNeeded)}).`;
    }

    if (deadline && deadline < minDate) found.deadline = 'Deadline cannot be in the past.';
    else if (deadline && deadline > maxDate) found.deadline = `At most ${LIMITS.MAX_DEADLINE_DAYS} days from today.`;

    return found;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    try {
      setSaving(true);
      const result = await editCampaign(request._id, {
        campaignTitle: title.trim(),
        campaignStory: story.trim(),
        fundraisingGoal: Number(goal),
        deadline, // '' removes the deadline
      });
      toast.success(result.message);
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="mc-card" onSubmit={(event) => void submit(event)} noValidate>
      <h2>Campaign details</h2>

      <FormInput
        id="mc-title"
        label="Campaign title"
        maxLength={LIMITS.TITLE_MAX}
        value={title}
        error={errors.title}
        onChange={(event) => setTitle(event.target.value)}
      />

      <TextAreaField
        id="mc-story"
        label="Campaign description (your story)"
        rows={10}
        value={story}
        error={errors.story}
        hint={`${countWords(story)} words`}
        onChange={(event) => setStory(event.target.value)}
      />

      <div className="mc-grid">
        <FormInput
          id="mc-goal"
          label="Fundraising goal (₹)"
          type="number"
          min="1"
          step="0.01"
          value={goal}
          error={errors.goal}
          onChange={(event) => setGoal(event.target.value)}
        />
        <FormInput
          id="mc-deadline"
          label="Deadline (optional)"
          type="date"
          min={minDate}
          max={maxDate}
          value={deadline}
          error={errors.deadline}
          onChange={(event) => setDeadline(event.target.value)}
        />
      </div>

      <p className="mc-note">
        Still needed after insurance and family help: <strong>{formatRupees(stillNeeded)}</strong>.{' '}
        {approved && 'Your campaign is live, so the goal can only be lowered. '}
        Clear the deadline field to remove the deadline. Current: {deadlineLabel(request.deadline)}.
      </p>

      <div className="up-actions">
        <span />
        <Button type="submit" loading={saving} loadingText="Saving...">
          Save changes
        </Button>
      </div>
    </form>
  );
}

// Patient: manage one campaign (edit it, post updates, see reactions)
function ManageCampaign() {
  const { requestId = '' } = useParams();
  const request = useFetch(() => getMyMedicalRequest(requestId), requestId);
  const [feedKey, setFeedKey] = useState(0); // a new key remounts the feed: page 1, newest update on top
  const r = request.data;

  return (
    <UserLayout>
      <div className="mc-page">
        <Link to={ROUTES.USER_MEDICAL_REQUESTS} className="cp-back">← My requests</Link>

        {request.loading && !r && <div className="ud-empty">Loading...</div>}
        {request.error && <div className="cb-alert">{request.error}</div>}

        {r && (
          <>
            <header className="mc-head">
              <div>
                <h1>Manage campaign</h1>
                <p className="mc-note">{r.patientName} · {r.medicalCondition}</p>
              </div>
              <StatusBadge label={STATUS_TEXT[r.status]} badge={REVIEW_STATUS_BADGE[r.status]} />
            </header>

            {r.status === 'rejected' ? (
              <div className="cb-alert">
                This request was rejected{r.rejectionReason ? `: ${r.rejectionReason}` : '.'} Please submit a new application.
              </div>
            ) : (
              // key = saved version, so the form fields reset to the newest saved values after each save
              <CampaignEditForm key={r.updatedKey ?? r._id} request={r} onSaved={request.reload} />
            )}

            {r.status === 'pending' && (
              <div className="up-empty">You can post updates and photos after the hospital approves your request.</div>
            )}

            {r.status === 'approved' && (
              <>
                <UpdateComposer requestId={r._id} onPosted={() => setFeedKey((key) => key + 1)} />
                                  <section className="mc-card">
                  <h2>Campaign progress</h2>
                  <ProgressBar raised={r.raisedAmount} goal={r.fundraisingGoal} />
                  <p className="mc-note">{r.donorCount} donors · {deadlineLabel(r.deadline)}</p>
                </section>
                <UpdatesFeed key={feedKey} campaignId={r._id} canManage />
              </>
            )}
          </>
        )}
      </div>
    </UserLayout>
  );
}

export default ManageCampaign;