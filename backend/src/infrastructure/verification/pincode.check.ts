import { injectable } from 'tsyringe';
import { CheckResult, PublicHospitalData, Suggestion } from '../../interfaces/verification.interface';
import { samePlace } from '../../utils/text-match';
import BaseVerificationCheck from './base.check';
import { getJson } from './safe-http';
import { config } from '../../config/env';

// Answer of {PINCODE_API_URL}/{pincode} (India Post, https://api.postalpincode.in/pincode)
interface PostOffice {
  Name: string;
  Block: string;
  District: string;
  State: string;
}
type PincodeResponse = Array<{ Status: string; PostOffice: PostOffice[] | null }>;

// Checks: is the pincode real, and do district / state / city match it?
@injectable()
export default class PincodeCheck extends BaseVerificationCheck {
  readonly key = 'pincode' as const;
  readonly label = 'Pincode & location';
  readonly weight = 2;

  protected async check(data: PublicHospitalData): Promise<CheckResult> {
    const entered = `${data.city}, ${data.district}, ${data.state} - ${data.pincode}`;
    if (!/^[1-9]\d{5}$/.test(data.pincode)) {
      return this.result('fail', entered, '—', 'Pincode must be 6 digits.');
    }

        const response = await getJson<PincodeResponse>(`${config.externalApis.pincodeUrl}/${data.pincode}`);
    const offices = response?.[0]?.Status === 'Success' ? response[0].PostOffice ?? [] : [];
    if (!offices.length) {
      return this.result('fail', entered, 'Pincode not found', 'This pincode does not exist in India Post records.');
    }

    const official = offices[0];
    const found = `${official.District}, ${official.State}`;
    const districtOk = offices.some((office) => samePlace(office.District, data.district));
    const stateOk = samePlace(official.State, data.state);
    // City is free text (area, town, block), so it only gives a warning
    const cityOk = offices.some(
      (office) => samePlace(office.Name, data.city) || samePlace(office.Block, data.city) || samePlace(office.District, data.city),
    );

    const suggestions: Suggestion[] = [];
    if (!districtOk) suggestions.push({ field: 'district', value: official.District });
    if (!stateOk) suggestions.push({ field: 'state', value: official.State });

    if (!stateOk) {
      return this.result('fail', entered, found, `Pincode belongs to ${official.State}, not ${data.state}.`, suggestions);
    }
    if (!districtOk) {
      return this.result('warning', entered, found, `Pincode belongs to ${official.District} district.`, suggestions);
    }
    if (!cityOk) {
      return this.result('warning', entered, found, `District and state match, but "${data.city}" is not a post office area of this pincode.`);
    }
    return this.result('pass', entered, found, 'Pincode, district and state match.');
  }
}