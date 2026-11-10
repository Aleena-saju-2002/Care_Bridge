import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import * as authService from '../../services/auth.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { isValidEmail } from '../../utils/validators';
import { homeForRole, ROUTES } from '../../constants/routes';
import type { Session } from '../../types/auth';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';

const GOOGLE_ENABLED = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const finishLogin = (session: Session) => {
    login(session);
    toast.success('Login successful.');
    navigate(homeForRole(session.user.role), { replace: true });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isValidEmail(email)) return void toast.warning('Please enter a valid email address.');
    if (!password) return void toast.warning('Please enter your password.');

    try {
      setLoading(true);
      finishLogin(await authService.login(email.trim().toLowerCase(), password));
    } catch (error) {
      toast.error(getErrorMessage(error, 'Login failed. Please check your email and password.'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async (credential?: string) => {
    if (!credential) return void toast.error('Google sign-in failed. Please try again.');
    try {
      finishLogin(await authService.loginWithGoogle(credential));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <Link to={ROUTES.HOME} className="auth-brand">CareBridge</Link>
          <h2>Welcome back</h2>
          <p>Sign in to continue to your CareBridge account.</p>
        </header>

        <form onSubmit={handleSubmit} className="auth-form" noValidate>
          <FormInput
            id="login-email"
            label="Email address"
            type="email"
            autoComplete="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <FormInput
            id="login-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div className="auth-aside">
            <Link to={ROUTES.FORGOT_PASSWORD}>Forgot password?</Link>
          </div>

          <Button type="submit" fullWidth loading={loading} loadingText="Signing in...">
            Login
          </Button>

          {GOOGLE_ENABLED && (
            <>
              <div className="auth-divider">or</div>
              <div className="auth-google">
                <GoogleLogin
                  onSuccess={(r) => void handleGoogle(r.credential)}
                  onError={() => toast.error('Google sign-in failed. Please try again.')}
                />
              </div>
            </>
          )}
        </form>

        <p className="auth-footer">
          <span>
            Don&apos;t have an account? <Link to={ROUTES.SIGNUP}>Sign up</Link>
          </span>
        </p>
      </section>
    </main>
  );
}

export default Login;