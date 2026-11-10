import dotenv from 'dotenv';
dotenv.config();

const required = ['MONGO_URI', 'REDIS_URL', 'JWT_SECRET', 'JWT_REFRESH_SECRET', 'EMAIL_USER', 'EMAIL_PASSWORD'];
required.forEach((name) => {
  if (!process.env[name]) throw new Error(`${name} is not defined`);
});

const nodeEnv = process.env.NODE_ENV || 'development';

export const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  isProduction: nodeEnv === 'production',
  mongoUri: process.env.MONGO_URI as string,
  redisUrl: process.env.REDIS_URL as string,
  jwtSecret: process.env.JWT_SECRET as string,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET as string,
  emailUser: process.env.EMAIL_USER as string,
  emailPassword: process.env.EMAIL_PASSWORD as string,
  googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
};