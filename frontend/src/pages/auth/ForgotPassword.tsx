import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as authService from '../../services/auth.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { isValidEmail } from '../../utils/validators';
import { ROUTES } from '../../constants/routes';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';

function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!isValidEmail(cleanEmail)) return void toast.warning('Please enter a valid email address.');

    try {
      setLoading(true);
      const result = await authService.forgotPassword(cleanEmail);
      toast.success(result.message);
      navigate(ROUTES.VERIFY_FORGOT_OTP, { state: { email: cleanEmail } });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to start password recovery.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <Link to={ROUTES.HOME} className="auth-brand">CareBridge</Link>
          <h2>Forgot password?</h2>
          <p>Enter your registered email to receive a password-reset OTP.</p>
        </header>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <FormInput id="forgot-email" label="Email address" type="email" autoComplete="email"
            placeholder="Enter your registered email" value={email}
            onChange={(e) => setEmail(e.target.value)} required />

          <Button type="submit" fullWidth loading={loading} loadingText="Sending OTP...">
            Send OTP
          </Button>
        </form>

        <p className="auth-footer">
          <span>Remembered your password? <Link to={ROUTES.LOGIN}>Login</Link></span>
        </p>
      </section>
    </main>
  );
}

export default ForgotPassword;