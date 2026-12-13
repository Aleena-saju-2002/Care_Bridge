import { inject, injectAll, injectable } from 'tsyringe';
import { TOKENS } from '../di/tokens';
import IHospitalRepository from '../interfaces/repositories/hospital.repository.interface';
import IHospital from '../interfaces/models/hospital.interface';
import {
  CheckResult,
  CORRECTABLE_FIELDS,
  CorrectableField,
  IHospitalVerifier,
  IVerificationCheck,
  PublicHospitalData,
} from '../interfaces/verification.interface';
import { HttpStatus } from '../constants/enums';
import { MESSAGES } from '../constants/messages';
import AppError from '../errors/app.error';
import { ILogger } from '../interfaces/ports';

// pass = full points, warning = half, fail = nothing. error / skipped are not counted.
const POINTS: Record<string, number | undefined> = { pass: 1, warning: 0.5, fail: 0 };

// Runs every check on a hospital's PUBLIC data and saves the report.
@injectable()
export default class HospitalVerificationService implements IHospitalVerifier {
  constructor(
    @inject(TOKENS.HospitalRepository) private readonly _hospitals: IHospitalRepository,
    @injectAll(TOKENS.VerificationCheck) private readonly _checks: IVerificationCheck[], // injected list: add a check in container.ts only
    @inject(TOKENS.Logger) private readonly _logger: ILogger,
  ) {}

  // Called after registration: does not make the hospital wait
  runInBackground(hospitalId: string): void {
    void this.run(hospitalId).catch((error: unknown) => {
      this._logger.error('Auto verification failed', { hospitalId, error });
    });
  }

  async run(hospitalId: string): Promise<void> {
    const hospital = await this._hospitals.findById(hospitalId);
    if (!hospital) return;

    await this._hospitals.saveAutoVerification(hospitalId, {
      status: 'running',
      score: null,
      checks: hospital.autoVerification?.checks ?? [],
      checkedAt: new Date(),
    });

    try {
      const data = this.toPublicData(hospital);

      // All checks at the same time. One failing website does not stop the others.
      const settled = await Promise.allSettled(this._checks.map((check) => check.run(data)));
      const results: CheckResult[] = settled.map((outcome, index) => {
        if (outcome.status === 'fulfilled') return outcome.value;
        const check = this._checks[index];
        this._logger.warn('Verification check could not run', { hospitalId, check: check.key, reason: String(outcome.reason) });
        return {
          key: check.key, label: check.label, result: 'error', entered: '', found: '',
          message: 'Could not check now (outside service did not answer). Try "Re-run checks".', suggestions: [],
        };
      });

      await this._hospitals.saveAutoVerification(hospitalId, {
        status: 'completed',
        score: this.score(results),
        checks: results,
        checkedAt: new Date(),
      });
      this._logger.info('Auto verification completed', { hospitalId });
    } catch (error) {
      await this._hospitals.saveAutoVerification(hospitalId, {
        status: 'failed', score: null, checks: [], checkedAt: new Date(),
      });
      throw error;
    }
  }

  // Admin clicked "Use suggested value": copy it into the hospital, then check again
  async applySuggestion(hospitalId: string, field: string, adminId: string): Promise<void> {
    if (!CORRECTABLE_FIELDS.includes(field as CorrectableField)) {
      throw new AppError(MESSAGES.VERIFICATION.FIELD_NOT_ALLOWED, HttpStatus.BAD_REQUEST);
    }
    const hospital = await this._hospitals.findById(hospitalId);
    if (!hospital) throw new AppError(MESSAGES.HOSPITAL.NOT_FOUND, HttpStatus.NOT_FOUND);

    // The value comes from OUR saved report, never from the request body
    const suggestion = hospital.autoVerification?.checks
      .flatMap((check) => check.suggestions)
      .find((item) => item.field === field);
    if (!suggestion) throw new AppError(MESSAGES.VERIFICATION.NO_SUGGESTION, HttpStatus.NOT_FOUND);

    const oldValue = hospital[suggestion.field as CorrectableField];
    await this._hospitals.updateCorrectableField(hospitalId, suggestion.field, suggestion.value);
    this._logger.info('Hospital field corrected from verification', {
      hospitalId, adminId, field, from: oldValue, to: suggestion.value,
    });

    this.runInBackground(hospitalId); // report updates with the new value
  }

  // Encapsulation: only public fields leave this class
  private toPublicData(h: IHospital): PublicHospitalData {
    return {
      id: String(h._id),
      hospitalName: h.hospitalName,
      phone: h.phone,
      website: h.website,
      email: h.representativeEmail,
      city: h.city,
      district: h.district,
      state: h.state,
      pincode: h.pincode,
      ifscCode: h.ifscCode,
      bankName: h.bankName,
    };
  }

  // Weighted score 0-100 (pincode and IFSC count double)
  private score(results: CheckResult[]): number | null {
    let earned = 0;
    let possible = 0;
    results.forEach((result, index) => {
      const points = POINTS[result.result];
      if (points === undefined) return; // error / skipped
      const weight = this._checks[index].weight;
      earned += points * weight;
      possible += weight;
    });
    return possible ? Math.round((earned / possible) * 100) : null;
  }
}