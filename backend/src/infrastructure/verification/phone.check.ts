import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../../di/tokens';
import IHospitalRepository from '../../interfaces/repositories/hospital.repository.interface';
import { CheckResult, PublicHospitalData } from '../../interfaces/verification.interface';
import BaseVerificationCheck from './base.check';

// "+91 484-2345678" -> "4842345678" (removes +91 / 91 / leading 0)
export const lastTenDigits = (phone: string): string => {
  let digits = phone.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
};

// Checks: is it a valid Indian number, and is no other hospital using it?
// (no outside call: the duplicate search is in our own database)
@injectable()
export default class PhoneCheck extends BaseVerificationCheck {
  readonly key = 'phone' as const;
  readonly label = 'Hospital phone';

  constructor(@inject(TOKENS.HospitalRepository) private readonly _hospitals: IHospitalRepository) {
    super();
  }

  protected async check(data: PublicHospitalData): Promise<CheckResult> {
    const digits = lastTenDigits(data.phone);
    // Indian numbers: 10 digits. Mobiles start with 6-9, landlines (STD code + number) with 1-5.
    if (!/^[1-9]\d{9}$/.test(digits)) {
      return this.result('fail', data.phone, '—', 'Not a valid Indian phone number.');
    }
    const type = /^[6-9]/.test(digits) ? 'Mobile' : 'Landline';

    const other = await this._hospitals.findOtherByPhone(digits, data.id);
    if (other) {
      return this.result('warning', data.phone, `${type}, also used by ${other.hospitalName}`, 'Another hospital uses this phone number.');
    }
    return this.result('pass', data.phone, `Valid ${type.toLowerCase()} number`, 'Valid number, not used by another hospital.');
  }
}