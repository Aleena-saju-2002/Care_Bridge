import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as authService from '../../services/auth.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { isSixDigitOtp, isValidEmail } from '../../utils/validators';
import { ROUTES } from '../../constants/routes';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';

function VerifyForgotPasswordOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState<string>(location.state?.email ?? '');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanEmail = email.trim().toLowerCase();

    if (!isValidEmail(cleanEmail)) return void toast.warning('Please enter a valid email address.');
    if (!isSixDigitOtp(otp)) return void toast.warning('Enter the six-digit OTP.');

    try {
      setLoading(true);
      const result = await authService.verifyForgotPasswordOtp(cleanEmail, otp);
      toast.success(result.message);
      navigate(ROUTES.RESET_PASSWORD, { state: { email: cleanEmail } });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Invalid or expired OTP. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <Link to={ROUTES.HOME} className="auth-brand">CareBridge</Link>
          <h2>Verify OTP</h2>
          <p>Enter the six-digit OTP sent to your email address.</p>
        </header>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <FormInput id="verify-email" label="Email address" type="email" value={email}
            onChange={(e) => setEmail(e.target.value)} required />
          <FormInput id="verify-otp" label="Six-digit OTP" inputMode="numeric" maxLength={6}
            placeholder="Enter OTP" value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} required />

          <Button type="submit" fullWidth loading={loading} loadingText="Verifying...">
            Verify OTP
          </Button>
        </form>

        <p className="auth-footer">
          <Link to={ROUTES.FORGOT_PASSWORD}>Back</Link>
        </p>
      </section>
    </main>
  );
}

export default VerifyForgotPasswordOtp;