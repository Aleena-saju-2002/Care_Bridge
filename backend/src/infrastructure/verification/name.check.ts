import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../../di/tokens';
import IHospitalRepository from '../../interfaces/repositories/hospital.repository.interface';
import { CheckResult, IPlaceSearch, PlaceResult, PublicHospitalData } from '../../interfaces/verification.interface';
import { samePlace, wordCoverage } from '../../utils/text-match';
import BaseVerificationCheck from './base.check';

// Checks the hospital NAME in two places:
//  1. our own database: is another hospital already registered with this name?
//  2. OpenStreetMap: is there a place with this name at this pincode / district?
// The name is never auto-corrected (it is a legal name), so there is no suggestion.
@injectable()
export default class NameCheck extends BaseVerificationCheck {
  readonly key = 'name' as const;
  readonly label = 'Hospital name';

  constructor(
    @inject(TOKENS.HospitalRepository) private readonly _hospitals: IHospitalRepository,
    @inject(TOKENS.PlaceSearch) private readonly _places: IPlaceSearch, // interface, not the OpenStreetMap class (DIP)
  ) {
    super();
  }

  protected async check(data: PublicHospitalData): Promise<CheckResult> {
    const entered = `${data.hospitalName}, ${data.pincode}`;

    const duplicate = await this._hospitals.findOtherByName(data.hospitalName, data.id);
    if (duplicate) {
      return this.result('warning', entered, `Already registered: ${duplicate.hospitalName}, ${duplicate.city}`,
        'Another hospital on CareBridge has the same name. Check it is not a duplicate account.');
    }

    // Search "name, pincode" first; if nothing, "name, district, state"
    let results = await this._places.search(`${data.hospitalName}, ${data.pincode}`);
    if (!results.length) results = await this._places.search(`${data.hospitalName}, ${data.district}, ${data.state}`);

    const sameName = results.filter((place) => wordCoverage(data.hospitalName, place.name) >= 0.6);
    const samePlaceMatch = sameName.find((place) => this.isNear(place, data));

    if (samePlaceMatch) {
      return this.result('pass', entered, this.short(samePlaceMatch),
        'A place with this name exists at this location on OpenStreetMap.');
    }
    if (sameName.length) {
      return this.result('warning', entered, this.short(sameName[0]),
        'This name was found on the map, but in a different area.');
    }
    // Many small hospitals are not on OpenStreetMap, so this is not a "fail"
    return this.result('warning', entered, 'Not found on OpenStreetMap',
      'Name not found on the map. Small or new hospitals are often missing, so check the documents.');
  }

  private isNear(place: PlaceResult, data: PublicHospitalData): boolean {
    if (place.postcode && place.postcode.replace(/\s/g, '') === data.pincode) return true;
    return Boolean(place.district) && samePlace(place.district, data.district) && samePlace(place.state, data.state);
  }

  private short(place: PlaceResult): string {
    return `${place.displayName.slice(0, 110)} (OpenStreetMap)`;
  }
}