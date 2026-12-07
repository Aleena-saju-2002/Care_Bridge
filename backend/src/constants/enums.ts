export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
}

// One enum for the hospital approval status (the duplicate "VerificationStatus" was removed)
export enum HospitalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

// Status of a patient's medical fund request
export enum MedicalRequestStatus {
  PENDING = 'pending',     // waiting for the hospital to verify
  APPROVED = 'approved',   // verified: the campaign can be published
  REJECTED = 'rejected',   // hospital found a problem (see rejectionReason)
}

export enum Role { USER = 'user', ADMIN = 'admin', HOSPITAL = 'hospital' }
export enum AccountType { USER = 'user', HOSPITAL = 'hospital' }
export enum OtpPurpose { REGISTRATION = 'registration', FORGOT_PASSWORD = 'forgot-password' }