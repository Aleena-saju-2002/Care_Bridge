import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import UserLayout from '../../../components/user/UserLayout';
import Button from '../../../components/common/Button';
import ConfirmModal from '../../../components/common/ConfirmModal';
import { useAuth } from '../../../context/AuthContext';
import { useFetch } from '../../../hooks/useFetch';
import { ROUTES } from '../../../constants/routes';
import { getHospitalOptions, submitMedicalRequest } from '../../../services/medicalRequest.service';
import { getErrorMessage } from '../../../utils/getErrorMessage';
import {
  DOCUMENTS,
  EMPTY_FORM,
  buildFormData,
  checkFile,
  validateFinancialStep,
  validatePersonalStep,
  validateReviewStep,
} from './medicalForm';
import type { DocumentField, FieldName, FormErrors, MedicalFiles, MedicalFormValues } from './medicalForm';
import { Stepper } from './FormParts';
import StepPersonal from './StepPersonal';
import StepFinancial from './StepFinancial';
import StepReview from './StepReview';
import './Medical.css';

const STEP_TITLES = [
  'Step 1 of 3: Personal & Medical Information',
  'Step 2 of 3: Financial Details & Documents',
  'Step 3 of 3: Campaign Details & Review',
];

// Move to the first field with an error so the user sees what to fix
const focusFirstError = () => {
  window.requestAnimationFrame(() => {
    const target = document.querySelector<HTMLElement>('[aria-invalid="true"], [data-error="true"]');
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    target?.focus({ preventScroll: true });
  });
};

// User: 3-step medical fund request form
function MedicalRequestForm() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [step, setStep] = useState(1);
 const [values, setValues] = useState<MedicalFormValues>(() => ({
    ...EMPTY_FORM,
    email: user?.email ?? '',
  }));
  const [files, setFiles] = useState<MedicalFiles>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [changed, setChanged] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const hospitals = useFetch(getHospitalOptions, 'hospital-options');
  const hospitalList = hospitals.data ?? [];
  const hospitalName = hospitalList.find((h) => h._id === values.hospitalId)?.hospitalName ?? '';

  const clearError = (field: FieldName | DocumentField) =>
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });

  const changeValue = (field: FieldName, value: string | boolean) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setChanged(true);
    clearError(field);
  };

  const changeFile = (field: DocumentField, file: File | undefined) => {
    if (file) {
      const doc = DOCUMENTS.find((d) => d.field === field);
      const problem = checkFile(file, doc?.imageOnly);
      if (problem) {
        setErrors((previous) => ({ ...previous, [field]: problem }));
        return;
      }
    }
    setFiles((previous) => ({ ...previous, [field]: file }));
    setChanged(true);
    clearError(field);
  };

  const errorsForStep = (current: number): FormErrors => {
    if (current === 1) return validatePersonalStep(values);
    if (current === 2) return validateFinancialStep(values, files);
    return validateReviewStep(values);
  };

  const goNext = () => {
    const stepErrors = errorsForStep(step);
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length) {
      toast.warning('Please fix the highlighted fields.', { toastId: 'fix-fields' }); // shown once, not stacked
      focusFirstError();
      return;
    }
    setStep(step + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setErrors({});
    setStep(step - 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submit = async () => {
    // check all steps again (the user may have gone back and changed something)
    const allErrors = { ...validatePersonalStep(values), ...validateFinancialStep(values, files), ...validateReviewStep(values) };
    if (Object.keys(allErrors).length) {
      const firstStep = Object.keys(validatePersonalStep(values)).length ? 1
        : Object.keys(validateFinancialStep(values, files)).length ? 2 : 3;
      setErrors(allErrors);
      setStep(firstStep);
      toast.warning('Please fix the highlighted fields.', { toastId: 'fix-fields' }); // shown once, not stacked
      focusFirstError();
      return;
    }

    try {
      setSubmitting(true);
      const result = await submitMedicalRequest(buildFormData(values, files));
      toast.success(result.message);
      navigate(ROUTES.USER_MEDICAL_REQUESTS, { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not submit your request. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const exit = () => (changed ? setConfirmExit(true) : navigate(ROUTES.USER_MEDICAL));

  return (
    <UserLayout>
      <div className="mr-page">
        <header className="mr-header">
          <div>
            <h1>Medical Assistance Application</h1>
            <p>{STEP_TITLES[step - 1]}</p>
          </div>
          <button type="button" className="mr-link-btn" onClick={exit}>Exit Application</button>
        </header>

        <Stepper current={step} />

        {hospitals.error && step === 1 && <div className="cb-alert">{hospitals.error}</div>}

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (step < 3) goNext();
            else void submit();
          }}
        >
          {step === 1 && (
            <StepPersonal
              values={values}
              errors={errors}
              hospitals={hospitalList}
              hospitalsLoading={hospitals.loading}
              onChange={changeValue}
            />
          )}
          {step === 2 && <StepFinancial values={values} files={files} errors={errors} onChange={changeValue} onFile={changeFile} />}
          {step === 3 && <StepReview values={values} files={files} errors={errors} hospitalName={hospitalName} onChange={changeValue} />}

          <div className="mr-footer">
            {step === 1 ? (
              <Button type="button" variant="secondary" onClick={exit}>Cancel</Button>
            ) : (
              <Button type="button" variant="secondary" onClick={goBack} disabled={submitting}>Previous</Button>
            )}
            <Button type="submit" loading={submitting} loadingText="Submitting...">
              {step < 3 ? 'Next' : 'Submit for Verification'}
            </Button>
          </div>
        </form>
      </div>

      <ConfirmModal
        isOpen={confirmExit}
        title="Leave the application?"
        message="Your answers and uploaded files will be lost."
        confirmText="Leave"
        danger
        onConfirm={() => navigate(ROUTES.USER_MEDICAL)}
        onCancel={() => setConfirmExit(false)}
      />
    </UserLayout>
  );
}

export default MedicalRequestForm;