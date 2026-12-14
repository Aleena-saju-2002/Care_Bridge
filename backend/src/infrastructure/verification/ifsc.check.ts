import { injectable } from 'tsyringe';
import { CheckResult, PublicHospitalData } from '../../interfaces/verification.interface';
import { normalize, similarity } from '../../utils/text-match';
import BaseVerificationCheck from './base.check';
import { getJson } from './safe-http';
import { config } from '../../config/env';

// Answer of {IFSC_API_URL}/{IFSC} (Razorpay, https://ifsc.razorpay.com)
interface IfscResponse {
  BANK: string;
  BRANCH: string;
  CITY: string;
  STATE: string;
}

// Short names people type for big banks
const BANK_SHORT_NAMES: Record<string, string> = {
  sbi: 'state bank of india',
  pnb: 'punjab national bank',
  bob: 'bank of baroda',
  boi: 'bank of india',
  iob: 'indian overseas bank',
  uco: 'uco bank',
  hdfc: 'hdfc bank',
  icici: 'icici bank',
  axis: 'axis bank',
  kotak: 'kotak mahindra bank',
  canara: 'canara bank',
  idbi: 'idbi bank',
  federal: 'federal bank',
  union: 'union bank of india',
};

const expand = (bankName: string): string => {
  const clean = normalize(bankName).replace(/ bank$/, '').replace(/ ltd$| limited$/, '');
  return BANK_SHORT_NAMES[clean] ?? normalize(bankName);
};

// Checks: does the IFSC exist, and is it of the bank the hospital typed?
@injectable()
export default class IfscCheck extends BaseVerificationCheck {
  readonly key = 'ifsc' as const;
  readonly label = 'Bank IFSC';
  readonly weight = 2;

  protected async check(data: PublicHospitalData): Promise<CheckResult> {
    const entered = `${data.bankName} (${data.ifscCode})`;
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(data.ifscCode)) {
      return this.result('fail', entered, '—', 'IFSC format is wrong (example: SBIN0001234).');
    }

        const bank = await getJson<IfscResponse>(`${config.externalApis.ifscUrl}/${data.ifscCode}`);
    if (!bank) return this.result('fail', entered, 'IFSC not found', 'This IFSC code does not exist.');

    const found = `${bank.BANK}, ${bank.BRANCH}, ${bank.CITY}`;
    const typed = expand(data.bankName);
    const official = normalize(bank.BANK);
    const score = Math.max(similarity(typed, official), official.includes(typed) || typed.includes(official) ? 1 : 0);

    if (score >= 0.75) return this.result('pass', entered, found, 'Bank name matches the IFSC code.');
    return this.result(
      score >= 0.45 ? 'warning' : 'fail',
      entered,
      found,
      `IFSC belongs to ${bank.BANK}.`,
      [{ field: 'bankName', value: bank.BANK }],
    );
  }
}