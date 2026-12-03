import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import type { SignOptions } from 'jsonwebtoken';

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });

const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to a secret of at least 32 characters.');
}

export const env = {
  port: Number(process.env.PORT || 5000),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskforge',
  jwtSecret,
  jwtExpiresIn: (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'],
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  nodeEnv: process.env.NODE_ENV || 'development',
};
