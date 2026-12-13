// Types for the automatic check of a hospital's PUBLIC details.

export type CheckKey = 'name' | 'pincode' | 'ifsc' | 'website' | 'email' | 'phone';

// pass = matches, warning = something looks wrong, fail = clearly wrong,
// error = the outside service did not answer, skipped = nothing to check
export type CheckOutcome = 'pass' | 'warning' | 'fail' | 'error' | 'skipped';

export type AutoVerificationStatus = 'running' | 'completed' | 'failed';

// Only these fields may ever be corrected from a suggestion
export const CORRECTABLE_FIELDS = ['district', 'state', 'bankName'] as const;
export type CorrectableField = (typeof CORRECTABLE_FIELDS)[number];

export interface Suggestion {
  field: CorrectableField;
  value: string;
}

export interface CheckResult {
  key: CheckKey;
  label: string;
  result: CheckOutcome;
  entered: string; // what the hospital typed
  found: string;   // what the public source says
  message: string;
  suggestions: Suggestion[];
}

export interface IAutoVerification {
  status: AutoVerificationStatus;
  score: number | null; // 0-100, null when nothing could be checked
  checks: CheckResult[];
  checkedAt: Date;
}

// The ONLY data a check receives. Private data (account number, representative
// details, documents, password) is not in here, so it can never be sent outside.
export interface PublicHospitalData {
  id: string;
  hospitalName: string;
  phone: string;
  website?: string;
  email: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  ifscCode: string;
  bankName: string;
}

// Every check class implements this (Strategy pattern)
export interface IVerificationCheck {
  readonly key: CheckKey;
  readonly label: string;
  readonly weight: number; // how much it counts in the score
  run(data: PublicHospitalData): Promise<CheckResult>;
}

// What the other services need from the verifier
export interface IHospitalVerifier {
  runInBackground(hospitalId: string): void;
  applySuggestion(hospitalId: string, field: string, adminId: string): Promise<void>;
}


// One place found on a map service
export interface PlaceResult {
  name: string;
  displayName: string;
  postcode: string;
  district: string;
  state: string;
}

// Search places by name (OpenStreetMap today). The name check only knows this interface.
export interface IPlaceSearch {
  search(query: string): Promise<PlaceResult[]>;
}