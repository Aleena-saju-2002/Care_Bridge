import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { signup } from '../../services/auth.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { savePendingEmail } from '../../utils/pendingEmail';
import { getMaxDob, isAdult, isValidEmail } from '../../utils/validators';
import { MIN_AGE, MIN_PASSWORD_LENGTH } from '../../constants/app';
import { ROUTES } from '../../constants/routes';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';
import PasswordInput from '../../components/common/PasswordInput';

function UserSignup() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim() || !email.trim() || !dob || !password || !confirmPassword) {
      return void toast.error('Please fill in all fields.');
    }
    if (!isValidEmail(email)) return void toast.error('Please enter a valid email address.');
    if (!isAdult(dob)) return void toast.error(`You must be at least ${MIN_AGE} years old to register.`);
    if (password.length < MIN_PASSWORD_LENGTH) {
      return void toast.error(`Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    if (password !== confirmPassword) return void toast.error('Passwords do not match.');

    const cleanEmail = email.trim().toLowerCase();

    try {
      setLoading(true);
      const response = await signup({ name: name.trim(), email: cleanEmail, dob, password });
      toast.success(response.message || 'OTP sent to your email.');
      // Send the email to the OTP page, so the user does not type it again
      savePendingEmail(cleanEmail);
      navigate(ROUTES.VERIFY_OTP, { state: { email: cleanEmail } });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <header className="auth-header">
          <Link to={ROUTES.HOME} className="auth-brand">CareBridge</Link>
          <h2>Create user account</h2>
          <p>Register to join the CareBridge community.</p>
        </header>

        <form onSubmit={handleSubmit} className="auth-form" noValidate autoComplete="off">
          <FormInput id="name" label="Full name" placeholder="Enter your full name"
            autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} required />
          <FormInput id="email" label="Email address" type="email" placeholder="Enter your email"
            autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <FormInput id="dob" label={`Date of birth (${MIN_AGE}+ only)`} type="date" value={dob}
            max={getMaxDob()} onChange={(e) => setDob(e.target.value)} required />
          <PasswordInput id="password" label="Password" placeholder="Create a password"
            autoComplete="new-password" value={password}
            onChange={(e) => setPassword(e.target.value)} required />
          <PasswordInput id="confirmPassword" label="Confirm password"
            placeholder="Confirm your password" autoComplete="new-password"
            value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />

          <Button type="submit" fullWidth loading={loading} loadingText="Creating account...">
            Sign up
          </Button>
        </form>

        <p className="auth-footer">
          <span>Already have an account? <Link to={ROUTES.LOGIN}>Login</Link></span>
          <Link to={ROUTES.SIGNUP}>Back to registration options</Link>
        </p>
      </section>
    </main>
  );
}

export default UserSignup;