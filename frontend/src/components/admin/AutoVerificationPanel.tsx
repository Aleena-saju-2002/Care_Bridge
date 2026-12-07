import Button from '../common/Button';
import { scoreBadge } from '../../constants/hospitalStatus';
import type { AutoVerification, CheckOutcome, CorrectableField } from '../../services/admin.service';
import './AutoVerificationPanel.css';

const RESULT_TEXT: Record<CheckOutcome, string> = {
  pass: '✓ Match',
  warning: '⚠ Check',
  fail: '✕ Wrong',
  error: '… Not checked',
  skipped: '— Skipped',
};

const RESULT_CLASS: Record<CheckOutcome, string> = {
  pass: 'cb-badge--success',
  warning: 'cb-badge--warning',
  fail: 'cb-badge--danger',
  error: 'av-badge--muted',
  skipped: 'av-badge--muted',
};

const FIELD_LABEL: Record<CorrectableField, string> = {
  district: 'district',
  state: 'state',
  bankName: 'bank name',
};

interface Props {
  report: AutoVerification | null;
  busy: boolean;
  onRerun: () => void;
  onApply: (field: CorrectableField) => void;
}

// Shows the result of the automatic check of the hospital's PUBLIC data
export default function AutoVerificationPanel({ report, busy, onRerun, onApply }: Props) {
  const running = report?.status === 'running';

  return (
    <section className="admin-panel av-panel">
      <div className="admin-panel-head">
        <div>
          <h2 className="admin-detail-title">
            Auto verification{' '}
            {report?.score != null && !running && (
              <span className={`cb-badge ${scoreBadge(report.score)}`}>Score {report.score}/100</span>
            )}
          </h2>
          <p>Public details compared with OpenStreetMap, India Post, the RBI IFSC list, the website and DNS.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={onRerun} loading={busy || running} loadingText="Checking...">
          ↻ Re-run checks
        </Button>
      </div>

      {!report && <div className="admin-message">Not checked yet. Press “Re-run checks”.</div>}
      {running && <div className="admin-message">Checking public data… this takes a few seconds.</div>}
      {report?.status === 'failed' && (
        <div className="cb-alert admin-error">The checks could not finish. Please try again.</div>
      )}

      {report && !running && report.checks.length > 0 && (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table av-table">
              <thead>
                <tr>
                  <th>Check</th>
                  <th>Entered</th>
                  <th>Found online</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {report.checks.map((check) => (
                  <tr key={check.key}>
                    <td><strong>{check.label}</strong></td>
                    <td>{check.entered || '—'}</td>
                    <td>
                      {check.found || '—'}
                      <small className="av-message">{check.message}</small>
                      {check.suggestions.map((suggestion) => (
                        <Button key={suggestion.field} size="sm" variant="secondary" className="av-apply"
                          disabled={busy} onClick={() => onApply(suggestion.field)}>
                          Use “{suggestion.value}” as {FIELD_LABEL[suggestion.field]}
                        </Button>
                      ))}
                    </td>
                    <td><span className={`cb-badge ${RESULT_CLASS[check.result]}`}>{RESULT_TEXT[check.result]}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="av-note">
            Last checked {new Date(report.checkedAt).toLocaleString('en-IN')}. The score only helps you —
            always check the documents before approving.
          </p>
          {report.checks.some((check) => check.key === 'name') && (
            <p className="av-note">
              Name search: data ©{' '}
              <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
                OpenStreetMap contributors
              </a>
              , ODbL.
            </p>
          )}
        </>
      )}
    </section>
  );
}