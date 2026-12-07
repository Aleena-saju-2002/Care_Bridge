import {
  CheckKey,
  CheckOutcome,
  CheckResult,
  IVerificationCheck,
  PublicHospitalData,
  Suggestion,
} from '../../interfaces/verification.interface';

// Parent class of every check (inheritance). It builds the result object
// so each child only writes its own logic in check().
export default abstract class BaseVerificationCheck implements IVerificationCheck {
  abstract readonly key: CheckKey;
  abstract readonly label: string;
  readonly weight: number = 1;

  // Each child class writes this (polymorphism: same name, different work)
  protected abstract check(data: PublicHospitalData): Promise<CheckResult>;

  async run(data: PublicHospitalData): Promise<CheckResult> {
    return this.check(data);
  }

  protected result(
    result: CheckOutcome,
    entered: string,
    found: string,
    message: string,
    suggestions: Suggestion[] = [],
  ): CheckResult {
    return { key: this.key, label: this.label, result, entered, found, message, suggestions };
  }
}