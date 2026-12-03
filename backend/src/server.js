import mongoose from 'mongoose';
import app from './app.js';
import { env } from './config/env.js';

try {
  await mongoose.connect(env.mongoUri);
  app.listen(env.port, () => console.log(`TaskForge API listening on http://localhost:${env.port}`));
} catch (error) {
  console.error('Failed to connect to MongoDB:', error.message);
  process.exitCode = 1;
}
