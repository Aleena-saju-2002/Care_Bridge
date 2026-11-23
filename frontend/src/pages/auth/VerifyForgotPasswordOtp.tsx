import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as authService from '../../services/auth.service';
import { useCountdown } from '../../hooks/useCountdown';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { isSixDigitOtp } from '../../utils/validators';
import { OTP_RESEND_SECONDS } from '../../constants/app';
import { ROUTES } from '../../constants/routes';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';

function VerifyForgotPasswordOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  // The Forgot Password page sends the email here, so we don't ask for it again
  const email: string = (location.state as { email?: string } | null)?.email ?? '';

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const { secondsLeft, isRunning, restart } = useCountdown(OTP_RESEND_SECONDS);

  // Opened directly (no email)? Start the process again.
  if (!email) return <Navigate to={ROUTES.FORGOT_PASSWORD} replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isSixDigitOtp(otp)) return void toast.warning('Enter the six-digit OTP.');

    try {
      setLoading(true);
      const result = await authService.verifyForgotPasswordOtp(email, otp);
      toast.success(result.message);
      navigate(ROUTES.RESET_PASSWORD, { state: { email } });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Invalid or expired OTP. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      setResending(true);
      const result = await authService.forgotPassword(email);
      restart(OTP_RESEND_SECONDS);
      setOtp('');
      toast.success(result.message);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <Link to={ROUTES.HOME} className="auth-brand">CareBridge</Link>
          <h2>Verify OTP</h2>
          <p>
            Enter the six-digit OTP sent to <span className="auth-email">{email}</span>.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <FormInput id="verify-otp" label="Six-digit OTP" inputMode="numeric" maxLength={6}
            placeholder="Enter OTP" autoComplete="one-time-code" value={otp} autoFocus
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} required />

          <Button type="submit" fullWidth loading={loading} loadingText="Verifying...">
            Verify OTP
          </Button>
          <Button type="button" variant="secondary" fullWidth onClick={() => void handleResend()}
            disabled={isRunning} loading={resending} loadingText="Sending...">
            {isRunning ? `Resend OTP in ${secondsLeft}s` : 'Resend OTP'}
          </Button>
        </form>

        <p className="auth-footer">
          <Link to={ROUTES.FORGOT_PASSWORD}>Use a different email</Link>
        </p>
      </section>
    </main>
  );
}

export default VerifyForgotPasswordOtp;