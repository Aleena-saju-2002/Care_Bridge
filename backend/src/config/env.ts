import dotenv from 'dotenv';

dotenv.config();

// The ONLY file that reads process.env (ESLint blocks it everywhere else).
// Every value that can change between development, testing and production comes from .env.
// See .env.example for the full list.

const read = (name: string): string | undefined => {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
};

const required = (name: string): string => {
  const value = read(name);
  if (!value) throw new Error(`${name} is not defined in .env`);
  return value;
};

const number = (name: string, fallback: number): number => {
  const value = read(name);
  if (value === undefined) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) throw new Error(`${name} must be a positive number`);
  return parsed;
};

const bool = (name: string, fallback: boolean): boolean => {
  const value = read(name)?.toLowerCase();
  if (value === undefined) return fallback;
  return value === 'true' || value === '1';
};

const nodeEnv = read('NODE_ENV') ?? 'development';
const isProduction = nodeEnv === 'production';
const emailUser = required('EMAIL_USER');
const MB = 1024 * 1024;

export const config = {
  nodeEnv,
  isProduction,
  port: number('PORT', 5000),
  clientUrl: isProduction ? required('CLIENT_URL') : read('CLIENT_URL') ?? 'http://localhost:5173',
  trustProxy: number('TRUST_PROXY', 1), // 1 = behind one proxy (Render, Nginx)
  logLevel: read('LOG_LEVEL') ?? (isProduction ? 'info' : 'debug'),

  mongoUri: required('MONGO_URI'),
  redisUrl: required('REDIS_URL'),

  jwt: {
    accessSecret: required('JWT_SECRET'),
    refreshSecret: required('JWT_REFRESH_SECRET'),
    accessTtlSeconds: number('ACCESS_TOKEN_TTL_SECONDS', 15 * 60), // 15 minutes
    refreshTtlSeconds: number('REFRESH_TOKEN_TTL_SECONDS', 7 * 24 * 60 * 60), // 7 days
  },

  // Different sites in production (Vercel + Render) need SameSite=None + Secure
  cookie: {
    secure: bool('COOKIE_SECURE', isProduction),
    sameSite: (read('COOKIE_SAME_SITE') ?? (isProduction ? 'none' : 'lax')) as 'lax' | 'strict' | 'none',
  },

  bcryptSaltRounds: number('BCRYPT_SALT_ROUNDS', 12),

  otp: {
    ttlSeconds: number('OTP_TTL_SECONDS', 300),
    resendCooldownSeconds: number('OTP_RESEND_COOLDOWN_SECONDS', 60),
    maxAttempts: number('OTP_MAX_ATTEMPTS', 5),
    resetWindowSeconds: number('PASSWORD_RESET_WINDOW_SECONDS', 600),
    showInLogs: bool('SHOW_OTP_IN_LOGS', !isProduction), // never true in production
  },

  email: {
    user: emailUser,
    password: required('EMAIL_PASSWORD'),
  },

  googleClientId: read('GOOGLE_CLIENT_ID') ?? '',

  uploads: {
    dir: read('UPLOAD_DIR') ?? 'private-uploads',
    hospitalMaxFileBytes: number('HOSPITAL_DOC_MAX_MB', 5) * MB,
    medicalMaxFileBytes: number('MEDICAL_DOC_MAX_MB', 10) * MB,
  },

  // AI document check (RAG) with Google Gemini. No key = the AI check is turned off.
  ai: {
    apiKey: read('GEMINI_API_KEY') ?? '',
    baseUrl: read('GEMINI_API_URL') ?? 'https://generativelanguage.googleapis.com/v1beta',
    chatModel: read('GEMINI_CHAT_MODEL') ?? 'gemini-3.5-flash',
    embeddingModel: read('GEMINI_EMBEDDING_MODEL') ?? 'gemini-embedding-001',
    timeoutMs: number('AI_TIMEOUT_MS', 60000),
  },





  // Public APIs used by the hospital auto-verification
  externalApis: {
    timeoutMs: number('EXTERNAL_API_TIMEOUT_MS', 6000),
    pincodeUrl: read('PINCODE_API_URL') ?? 'https://api.postalpincode.in/pincode',
    ifscUrl: read('IFSC_API_URL') ?? 'https://ifsc.razorpay.com',
    nominatimUrl: read('NOMINATIM_API_URL') ?? 'https://nominatim.openstreetmap.org/search',
    nominatimContact: read('NOMINATIM_CONTACT_EMAIL') ?? emailUser,
  },
} as const;

export type AppConfig = typeof config;