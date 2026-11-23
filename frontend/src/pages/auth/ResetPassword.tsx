import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import * as authService from '../../services/auth.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { MIN_PASSWORD_LENGTH } from '../../constants/app';
import { ROUTES } from '../../constants/routes';
import Button from '../../components/common/Button';
import PasswordInput from '../../components/common/PasswordInput';

function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const email: string = (location.state as { email?: string } | null)?.email ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email) {
      toast.error('Please restart the forgot-password process.');
      navigate(ROUTES.FORGOT_PASSWORD);
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return void toast.warning(`Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    if (newPassword !== confirmPassword) return void toast.error('Passwords do not match.');

    try {
      setLoading(true);
      const result = await authService.resetPassword(email, newPassword);
      toast.success(result.message);
      navigate(ROUTES.LOGIN, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to reset your password. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <Link to={ROUTES.HOME} className="auth-brand">CareBridge</Link>
          <h2>Reset password</h2>
          <p>Create a new password for your account.</p>
        </header>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <PasswordInput id="new-password" label="New password"
            autoComplete="new-password" placeholder="Enter your new password"
            value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
          <PasswordInput id="confirm-password" label="Confirm password"
            autoComplete="new-password" placeholder="Re-enter your new password"
            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />

          <Button type="submit" fullWidth loading={loading} loadingText="Resetting...">
            Reset password
          </Button>
        </form>

        <p className="auth-footer">
          <Link to={ROUTES.LOGIN}>Back to login</Link>
        </p>
      </section>
    </main>
  );
}

export default ResetPassword;