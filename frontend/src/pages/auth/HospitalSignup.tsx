import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { registerHospital } from '../../services/hospital.service';
import { getErrorMessage } from '../../utils/getErrorMessage';
import { savePendingEmail } from '../../utils/pendingEmail';
import { isValidEmail } from '../../utils/validators';
import { MIN_PASSWORD_LENGTH } from '../../constants/app';
import { ROUTES } from '../../constants/routes';
import Button from '../../components/common/Button';
import FormInput from '../../components/common/FormInput';
import PasswordInput from '../../components/common/PasswordInput';

const hospitalFields = [
  ['hospitalName', 'Hospital name'],
  ['registrationNumber', 'Registration number'],
  ['yearEstablished', 'Year established'],
  ['website', 'Website (optional)'],
  ['phone', 'Hospital phone'],
  ['address', 'Full address'],
  ['city', 'City'],
  ['district', 'District'],
  ['pincode', 'PIN code'],
  ['state', 'State'],
] as const;

const representativeFields = [
  ['representativeName', 'Representative name'],
  ['representativeDesignation', 'Representative designation'],
  ['representativePhone', 'Representative phone'],
  ['representativeEmail', 'Representative email'],
  ['password', 'Password'],
] as const;

const bankFields = [
  ['accountHolderName', 'Account holder name'],
  ['bankName', 'Bank name'],
  ['accountNumber', 'Account number'],
  ['ifscCode', 'IFSC code'],
] as const;

const documentFields = [
  ['registrationCertificate', 'Registration certificate', true],
  ['license', 'Hospital license', true],
  ['idProof', 'Representative ID proof', true],
  ['addressProof', 'Hospital address proof', true],
  ['bankProof', 'Bank proof', true],
  ['nabhCertificate', 'NABH certificate (optional)', false],
  ['governmentCertificate', 'Government certificate (optional)', false],
] as const;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

function inputType(name: string): string {
  if (name === 'representativeEmail') return 'email';
  if (name === 'yearEstablished') return 'number';
  return 'text';
}

function HospitalSignup() {
  const navigate = useNavigate();
  const [values, setValues] = useState<Record<string, string>>({ accountType: 'savings' });
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [loading, setLoading] = useState(false);

  const setValue = (name: string, value: string) =>
    setValues((previous) => ({ ...previous, [name]: value }));

  const renderTextField = ([name, label]: readonly [string, string]) => {
    // The password gets the Show / Hide button
    if (name === 'password') {
      return (
        <PasswordInput
          key={name}
          id={name}
          label={label}
          required
          autoComplete="new-password"
          placeholder="Create a password"
          value={values[name] ?? ''}
          onChange={(event) => setValue(name, event.target.value)}
        />
      );
    }

    return (
      <FormInput
        key={name}
        id={name}
        label={label}
        type={inputType(name)}
        required={name !== 'website'}
        min={name === 'yearEstablished' ? 1800 : undefined}
        placeholder={`Enter ${label.toLowerCase()}`}
        value={values[name] ?? ''}
        onChange={(event) => setValue(name, event.target.value)}
      />
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = (values.representativeEmail ?? '').trim().toLowerCase();
    if (!isValidEmail(email)) return void toast.warning('Please enter a valid representative email.');
    if ((values.password ?? '').length < MIN_PASSWORD_LENGTH) {
      return void toast.warning(`Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    if (Object.values(files).some((file) => file && file.size > MAX_FILE_SIZE)) {
      return void toast.warning('Each file must be 5 MB or smaller.');
    }

    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      // never trim the password: spaces may be part of it
      formData.append(key, key === 'password' ? value : value.trim());
    });
    formData.set('representativeEmail', email);
    Object.entries(files).forEach(([key, file]) => {
      if (file) formData.append(key, file);
    });

    try {
      setLoading(true);
      await registerHospital(formData);
      toast.success('Registration successful. Check your email for the OTP.');
      // Send the email to the OTP page, so the hospital does not type it again
      savePendingEmail(email);
      navigate(ROUTES.VERIFY_OTP, { state: { email } });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Hospital registration failed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card auth-card--wide">
        <header className="auth-header">
          <Link to={ROUTES.HOME} className="auth-brand">CareBridge</Link>
          <h2>Hospital registration</h2>
          <p>Submit your hospital details for verification.</p>
        </header>

        <form onSubmit={handleSubmit}>
          <h3 className="form-section-title">Hospital details</h3>
          <div className="form-grid">{hospitalFields.map(renderTextField)}</div>

          <h3 className="form-section-title">Representative</h3>
          <div className="form-grid">{representativeFields.map(renderTextField)}</div>

          <h3 className="form-section-title">Bank details</h3>
          <div className="form-grid">
            {bankFields.map(renderTextField)}
            <div className="cb-field">
              <label htmlFor="accountType">Account type</label>
              <select
                id="accountType"
                required
                value={values.accountType}
                onChange={(event) => setValue('accountType', event.target.value)}
              >
                <option value="savings">Savings</option>
                <option value="current">Current</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <h3 className="form-section-title">Documents</h3>
          <p className="form-hint">Upload PDF, JPG or PNG files. Maximum 5 MB per file.</p>
          <div className="form-grid">
            {documentFields.map(([name, label, required]) => (
              <div className="cb-field" key={name}>
                <label htmlFor={name}>{label}</label>
                <input
                  id={name}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  required={required}
                  onChange={(event) =>
                    setFiles((previous) => ({ ...previous, [name]: event.target.files?.[0] ?? null }))
                  }
                />
              </div>
            ))}
          </div>

          <div style={{ marginTop: 28 }}>
            <Button type="submit" fullWidth loading={loading} loadingText="Submitting...">
              Register hospital
            </Button>
          </div>
        </form>

        <p className="auth-footer">
          <span>Already registered? <Link to={ROUTES.LOGIN}>Login</Link></span>
        </p>
      </section>
    </main>
  );
}

export default HospitalSignup;