import { Link } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';

function Signup() {
  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <Link to={ROUTES.HOME} className="auth-brand">CareBridge</Link>
          <h2>Create an account</h2>
          <p>Choose how you want to join CareBridge.</p>
        </header>

        <div className="choice-list">
          <Link to={ROUTES.SIGNUP_USER} className="choice-option">
            <span className="choice-icon">👤</span>
            <span>
              <strong>Register as a User</strong>
              <small>Create your account and join the CareBridge community.</small>
            </span>
          </Link>

          <Link to={ROUTES.SIGNUP_HOSPITAL} className="choice-option">
            <span className="choice-icon">🏥</span>
            <span>
              <strong>Register as a Hospital</strong>
              <small>Submit your hospital details for verification.</small>
            </span>
          </Link>
        </div>

        <p className="auth-footer">
          <span>
            Already registered? <Link to={ROUTES.LOGIN}>Login</Link>
          </span>
        </p>
      </section>
    </main>
  );
}

export default Signup;