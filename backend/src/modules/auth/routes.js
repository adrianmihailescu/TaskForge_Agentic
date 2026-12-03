import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Organization from '../../models/Organization.js';
import User from '../../models/User.js';
import { env } from '../../config/env.js';

const router = Router();

function createToken(user) {
  return jwt.sign({ sub: user.id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

function sessionResponse(user) {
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

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, organizationName } = req.body;
    if (![name, email, password, organizationName].every((value) => typeof value === 'string' && value.trim())) {
      return res.status(400).json({ message: 'Name, email, password, and organization name are required.' });
    }
    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({ message: 'Password must be between 8 and 72 characters.' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: 'An account with that email already exists.' });
    }

    const organization = await Organization.create({
      name: organizationName.trim(),
      slug: `${organizationName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    });
    try {
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        passwordHash: await bcrypt.hash(password, 12),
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

router.post('/login', async (req, res, next) => {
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
