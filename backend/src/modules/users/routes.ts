import { Router } from 'express';
import User from '../../models/User.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();

router.get('/', requireRole('organization_admin', 'project_manager'), async (req, res, next) => {
  try {
    const users = await User.find({ organization: req.user!.organization })
      .select('name email role')
      .sort({ name: 1 })
      .lean();
    return res.json(users);
  } catch (error) {
    return next(error);
  }
});

export default router;
