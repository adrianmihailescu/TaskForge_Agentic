import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Organization from '../../models/Organization.js';
import User, { type UserDocument } from '../../models/User.js';
import { env } from '../../config/env.js';

interface RegisterBody {
  name?: unknown;
  email?: unknown;
  password?: unknown;
  organizationName?: unknown;
}

interface LoginBody {
  email?: unknown;
  password?: unknown;
}

const router = Router();

function createToken(user: UserDocument): string {
  return jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function sessionResponse(user: UserDocument) {
  return {
    token: createToken(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organization.toString(),
    },
  };
}

router.post<{}, unknown, RegisterBody>('/register', async (req, res, next) => {
  try {
    const { name, email, password, organizationName } = req.body;
    if (![name, email, password, organizationName].every((value) => typeof value === 'string' && value.trim())) {
      return res.status(400).json({ message: 'Name, email, password, and organization name are required.' });
    }
    if ((password as string).length < 8 || (password as string).length > 72) {
      return res.status(400).json({ message: 'Password must be between 8 and 72 characters.' });
    }
    const normalizedEmail = (email as string).trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const orgName = (organizationName as string).trim();
    const organization = await Organization.create({
      name: orgName,
      slug: `${orgName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    });
    try {
      const user = await User.create({
        name: (name as string).trim(),
        email: normalizedEmail,
        passwordHash: await bcrypt.hash(password as string, 12),
        organization: organization.id,
        role: 'organization_admin',
      });
      return res.status(201).json(sessionResponse(user));
    } catch (error) {
      await Organization.deleteOne({ _id: organization.id });
      throw error;
    }
  } catch (error) {
    return next(error);
  }
});

router.post<{}, unknown, LoginBody>('/login', async (req, res, next) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Email or password is incorrect.' });
    }
    return res.json(sessionResponse(user));
  } catch (error) {
    return next(error);
  }
});

export default router;
