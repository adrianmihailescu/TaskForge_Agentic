import jwt from 'jsonwebtoken';
import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import User from '../models/User.js';
import { requireRole } from './roles.js';

export { requireRole };

export const requireAuth: RequestHandler = async (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'A valid bearer token is required.' });
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    if (typeof payload === 'string' || typeof payload.sub !== 'string') {
      return res.status(401).json({ message: 'Your session is invalid or has expired.' });
    }
    const user = await User.findById(payload.sub).select('name email role organization');
    if (!user)
      return res.status(401).json({ message: 'This account is no longer available.' });
    req.user = user;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError || error instanceof jwt.TokenExpiredError) {
      return res.status(401).json({ message: 'Your session is invalid or has expired.' });
    }
    return next(error);
  }
};
