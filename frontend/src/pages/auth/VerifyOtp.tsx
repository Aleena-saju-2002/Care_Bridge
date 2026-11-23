import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as authService from '../../services/auth.service';
import { useCountdown } from '../../hooks/useCountdown';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { clearPendingEmail, getPendingEmail } from '../../utils/pendingEmail';
import { isSixDigitOtp, isValidEmail } from '../../utils/validators';
import { OTP_RESEND_SECONDS } from '../../constants/app';
import { ROUTES } from '../../constants/routes';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';

function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();

  // The signup page sends the email here. After a page refresh it comes from sessionStorage.
  const knownEmail: string = (location.state as { email?: string } | null)?.email ?? getPendingEmail();

  const [email, setEmail] = useState(knownEmail);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  // The server already sent an OTP at signup, so the timer starts right away
  const { secondsLeft, isRunning, restart } = useCountdown(knownEmail ? OTP_RESEND_SECONDS : 0);

  const cleanEmail = email.trim().toLowerCase();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(cleanEmail)) return void toast.warning('Please enter a valid email address.');
    if (!isSixDigitOtp(otp)) return void toast.warning('OTP must contain exactly 6 digits.');

    try {
      setLoading(true);
      await authService.verifyOtp(cleanEmail, otp);
      clearPendingEmail();
      toast.success('Email verified. You can log in now.');
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!isValidEmail(cleanEmail)) return void toast.warning('Please enter a valid email address.');
    try {
      setResending(true);
      const result = await authService.resendOtp(cleanEmail);
      restart(result.data?.resendAfterSeconds ?? OTP_RESEND_SECONDS);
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
          <h2>Verify your email</h2>
          {knownEmail ? (
            <p>
              We sent a 6-digit OTP to <span className="auth-email">{knownEmail}</span>. It is valid for 5 minutes.
            </p>
          ) : (
            <p>Enter your email and the 6-digit OTP we sent. It is valid for 5 minutes.</p>
          )}
        </header>

        <form onSubmit={handleSubmit} className="auth-form" noValidate autoComplete="off">
          {/* Ask for the email only if we don't already know it */}
          {!knownEmail && (
            <FormInput id="otp-email" label="Email" type="email" placeholder="Enter your email"
              autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} required />
          )}
          <FormInput id="otp-code" label="Six-digit OTP" inputMode="numeric" maxLength={6}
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
          {knownEmail && <Link to={ROUTES.SIGNUP} className="auth-change-email">Wrong email? Register again</Link>}
          <Link to={ROUTES.LOGIN}>Back to login</Link>
        </p>
      </section>
    </main>
  );
}

export default VerifyOtp;