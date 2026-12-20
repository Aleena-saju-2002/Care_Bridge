// Settings that come from .env (config/env.ts) and are given to classes through DI.
// Services depend on these small interfaces, not on the whole config object.

export interface AuthSettings {
  accessTokenTtlSeconds: number; // how long an access token (JWT) lives
  refreshTokenTtlSeconds: number; // how long a refresh token lives
}

export interface OtpSettings {
  ttlSeconds: number; // how long an OTP is valid
  resendCooldownSeconds: number; // wait time before "Resend OTP" works again
  maxAttempts: number; // wrong tries before the OTP is deleted
  resetWindowSeconds: number; // time to set a new password after the OTP is verified
  showInLogs: boolean; // print the OTP in the log (development only)
}


export interface AiSettings {
  enabled: boolean; // false when GEMINI_API_KEY is empty: the app works, the AI check is just off
}