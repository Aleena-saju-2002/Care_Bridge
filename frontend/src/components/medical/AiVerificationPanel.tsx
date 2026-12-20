import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import Button from '../common/Button';
import { formatDate } from '../../utils/format';
import { getErrorMessage } from '../../utils/getErrorMessage';
import type { AiVerdict, AiVerification } from '../../services/medicalReview.service';
import './AiVerificationPanel.css';

const VERDICT_TEXT: Record<AiVerdict, string> = {
  match: '✓ Matches',
  partial: '⚠ Partly',
  mismatch: '✕ Different',
  not_found: '? Not found',
};

const VERDICT_CLASS: Record<AiVerdict, string> = {
  match: 'cb-badge--success',
  partial: 'cb-badge--warning',
  mismatch: 'cb-badge--danger',
  not_found: 'ai-badge--muted',
};

const scoreClass = (score: number) =>
  score >= 75 ? 'cb-badge--success' : score >= 50 ? 'cb-badge--warning' : 'cb-badge--danger';

const POLL_MS = 3000; // check for the result every 3 seconds
const MAX_WAIT_MS = 3 * 60 * 1000; // stop checking after 3 minutes

interface Props {
  report: AiVerification | null;
  onRerun: () => Promise<{ message: string }>;
  onRefresh: () => void; // loads the request again (to get the new report)
}

// AI document check (RAG): compares the form with the uploaded documents.
// Only a helper for the reviewer: the hospital / admin still decides.
export default function AiVerificationPanel({ report, onRerun, onRefresh }: Props) {
  const [starting, setStarting] = useState(false);
  const [waitingSince, setWaitingSince] = useState<number | null>(null);

  const running = report?.status === 'running';
  const isNewResult = report != null && waitingSince != null && new Date(report.checkedAt).getTime() >= waitingSince;
  const waiting = waitingSince != null && !(isNewResult && !running);
  const checking = running || waiting;

  // While the check runs, load the request again EVERY few seconds (setInterval keeps going
  // even when two answers in a row look the same). It stops by itself when the result is in.
  useEffect(() => {
    if (!checking) return;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      if (Date.now() - startedAt > MAX_WAIT_MS) {
        clearInterval(timer); // give up after 3 minutes, so the button is not stuck on "Checking..."
        setWaitingSince(null);
        return;
      }
      onRefresh();
    }, POLL_MS);
    return () => clearInterval(timer);
  }, [checking, onRefresh]);

  const rerun = async () => {
    try {
      setStarting(true);
      toast.success((await onRerun()).message);
      setWaitingSince(Date.now() - 2000); // small margin for clock differences
      onRefresh();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setStarting(false);
    }
  };

  const busy = starting || checking;

  return (
    <section className="mv-card ai-panel">
      <div className="ai-head">
        <div>
          <h2>
            🤖 AI document check{' '}
            {report?.status === 'completed' && report.score != null && (
              <span className={`cb-badge ${scoreClass(report.score)}`}>Score {report.score}/100</span>
            )}
          </h2>
          <p className="mv-muted">
            The AI reads the uploaded documents and compares them with what the patient typed in the form.
            It can make mistakes: always open the documents before you decide.
          </p>
        </div>
        {report?.status !== 'disabled' && (
          <Button variant="secondary" size="sm" loading={busy} loadingText="Checking..." onClick={() => void rerun()}>
            ↻ {report ? 'Re-run AI check' : 'Run AI check'}
          </Button>
        )}
      </div>

      {!report && !busy && <div className="ai-message">Not checked yet. Press “Run AI check”.</div>}
      {busy && <div className="ai-message">Reading the documents… this takes about a minute.</div>}
      {!busy && report?.status === 'disabled' && <div className="ai-message">{report.error}</div>}
      {!busy && report?.status === 'failed' && <div className="cb-alert">{report.error || 'The AI check failed.'}</div>}

      {!busy && report?.status === 'completed' && (
        <>
          {report.summary && (
            <div className="ai-summary">
              <strong>Summary of the documents</strong>
              <p>{report.summary}</p>
            </div>
          )}

          {report.flags.length > 0 && (
            <ul className="ai-flags">
              {report.flags.map((flag) => (
                <li key={flag}>⚠ {flag}</li>
              ))}
            </ul>
          )}

          <div className="mv-table-wrap">
            <table className="mv-table ai-table">
              <thead>
                <tr>
                  <th>Detail</th>
                  <th>Form says</th>
                  <th>Documents say</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {report.checks.map((check) => (
                  <tr key={check.key}>
                    <td><strong>{check.label}</strong></td>
                    <td>{check.claimed || '—'}</td>
                    <td>
                      {check.found || '—'}
                      <small className="ai-explain">{check.explanation}</small>
                      {check.sources.length > 0 && (
                        <details className="ai-sources">
                          <summary>Proof ({check.sources.length})</summary>
                          {check.sources.map((source, i) => (
                            <blockquote key={i}>
                              <b>{source.document}:</b> “{source.excerpt}”
                            </blockquote>
                          ))}
                        </details>
                      )}
                    </td>
                    <td>
                      <span className={`cb-badge ${VERDICT_CLASS[check.verdict]}`}>{VERDICT_TEXT[check.verdict]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="ai-foot mv-muted">
            Documents read:{' '}
            {report.documentsRead.map((doc) => `${doc.label}${doc.characters === 0 ? ' (no readable text)' : ''}`).join(', ') || 'none'}
            {' · '}Checked {formatDate(report.checkedAt)} with {report.model}
          </p>
        </>
      )}
    </section>
  );
}