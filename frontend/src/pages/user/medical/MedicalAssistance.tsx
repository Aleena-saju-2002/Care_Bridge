import { Link } from 'react-router-dom';
import UserLayout from '../../../components/user/UserLayout';
import { ROUTES } from '../../../constants/routes';
import './Medical.css';

const STEPS = [
  { icon: '📝', text: 'Complete your medical assistance application online.' },
  { icon: '📄', text: 'Upload your medical documents and identity proof.' },
  { icon: '🏥', text: 'Hospital reviews and verifies your request securely.' },
  { icon: '🚀', text: 'Once approved, your fundraising campaign goes live.' },
];

const INFO_NEEDED = [
  'Patient personal information',
  'Medical condition details',
  'Hospital selection & doctor name',
  'Estimated treatment cost',
  'Fundraising goal',
];

const DOCUMENTS_NEEDED = [
  'Medical report & hospital cost estimate',
  'Government ID proof',
  'Recent patient photograph',
  "Doctor's recommendation letter (optional)",
  'Income certificate (optional)',
];

const NOTES = [
  'Only verified medical requests will be published on the CareBridge platform.',
  'The hospital review process typically takes 1-2 business days.',
  "Your fundraising goal must closely match the hospital's estimated cost.",
  'You can track the status of your application in your dashboard.',
  'If rejected, you will receive feedback and can resubmit with corrected information.',
];

// User: information page before starting a medical fund request
function MedicalAssistance() {
  return (
    <UserLayout>
      <section className="ma-hero">
        <span className="ud-tag">MEDICAL ASSISTANCE</span>
        <h1>Submit a verified medical assistance request.</h1>
        <p>
          Need financial support for your medical treatment? Our partnered hospitals will review your
          application before your fundraising campaign is published for donors.
        </p>
        <div className="ma-actions">
          <Link to={ROUTES.USER_MEDICAL_APPLY} className="cb-btn cb-btn-primary">Start Application</Link>
          <Link to={ROUTES.USER_MEDICAL_REQUESTS} className="cb-btn cb-btn-secondary">View My Medical Requests</Link>
        </div>
      </section>

      <section className="ma-section">
        <h2>How It Works</h2>
        <ol className="ma-steps">
          {STEPS.map((step, index) => (
            <li key={step.text} className="ma-step">
              <span className="ma-step-icon" aria-hidden="true">{step.icon}</span>
              <span className="ma-step-label">Step {index + 1}</span>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="ma-section ma-columns">
        <div className="ma-card">
          <h3>Information You'll Need</h3>
          <ul className="ma-list">
            {INFO_NEEDED.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <div className="ma-card">
          <h3>Required Documents</h3>
          <ul className="ma-list">
            {DOCUMENTS_NEEDED.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="ma-section ma-card ma-notes">
        <h3>Important Notes</h3>
        <ul>
          {NOTES.map((note) => <li key={note}>{note}</li>)}
        </ul>
        <p className="ma-help">
          Need help? <a href="mailto:support@carebridge.com">support@carebridge.com</a>
        </p>
      </section>
    </UserLayout>
  );
}

export default MedicalAssistance;