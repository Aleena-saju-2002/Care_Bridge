// Injection tokens: one name for each interface.
// TypeScript interfaces do not exist when the code runs, so tsyringe cannot use them
// as keys. A token is the runtime "name" of an interface; di/container.ts links each
// token to the class that does the work.
export const TOKENS = {
  // tools (ports)
  Logger: Symbol.for('ILogger'),
  PasswordHasher: Symbol.for('IPasswordHasher'),
  TokenService: Symbol.for('ITokenService'),
  KeyValueStore: Symbol.for('IKeyValueStore'),
  EmailService: Symbol.for('IEmailService'),
  GoogleVerifier: Symbol.for('IGoogleVerifier'),
  SessionManager: Symbol.for('ISessionManager'),
  OtpService: Symbol.for('IOtpService'),
    AuthSettings: Symbol.for('AuthSettings'), // token lifetimes from .env
  OtpSettings: Symbol.for('OtpSettings'), // OTP rules from .env

  AiSettings: Symbol.for('AiSettings'),
  LanguageModel: Symbol.for('ILanguageModel'),
  EmbeddingService: Symbol.for('IEmbeddingService'),
  UploadedFileReader: Symbol.for('IUploadedFileReader'),
  MedicalDocumentVerifier: Symbol.for('IMedicalDocumentVerifier'),

  // hospital verification
  PlaceSearch: Symbol.for('IPlaceSearch'),
  VerificationCheck: Symbol.for('IVerificationCheck'), // many classes, injected as a list
  HospitalVerifier: Symbol.for('IHospitalVerifier'),
  AccountAdapter: Symbol.for('IAccountAdapter'), // many classes, injected as a list

  // repositories
  UserRepository: Symbol.for('IUserRepository'),
  AdminRepository: Symbol.for('IAdminRepository'),
  HospitalRepository: Symbol.for('IHospitalRepository'),
  MedicalRequestRepository: Symbol.for('IMedicalRequestRepository'),
    DocumentChunkRepository: Symbol.for('IDocumentChunkRepository'),

  // services
  AuthService: Symbol.for('IAuthService'),
  UserService: Symbol.for('IUserService'),
  AdminService: Symbol.for('IAdminService'),
  HospitalService: Symbol.for('IHospitalService'),
  AdminHospitalService: Symbol.for('IAdminHospitalService'),
  MedicalRequestService: Symbol.for('IMedicalRequestService'),
  HospitalMedicalRequestService: Symbol.for('IHospitalMedicalRequestService'),
  AdminMedicalRequestService: Symbol.for('IAdminMedicalRequestService'),
  CampaignService: Symbol.for('ICampaignService'),
    CampaignUpdateRepository: Symbol.for('ICampaignUpdateRepository'),
  CampaignUpdateService: Symbol.for('ICampaignUpdateService'),
} as const;