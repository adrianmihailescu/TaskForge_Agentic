import { Router } from 'express';
import Project from '../../models/Project.js';
import { requireRole } from '../../middleware/auth.js';

interface CreateProjectBody {
  name?: unknown;
  key?: unknown;
  description?: unknown;
}

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const projects = await Project.find({ organization: req.user!.organization }).sort({ updatedAt: -1 }).lean();
    return res.json(projects);
  } catch (error) { return next(error); }
});

router.post<{}, unknown, CreateProjectBody>('/', requireRole('organization_admin', 'project_manager'), async (req, res, next) => {
  try {
    const { name, key, description = '' } = req.body;
    if (typeof name !== 'string' || !name.trim() || typeof key !== 'string' || !/^[A-Za-z0-9]{2,8}$/.test(key)) {
      return res.status(400).json({ message: 'A project name and a 2–8 character alphanumeric key are required.' });
    }
    const project = await Project.create({
      name: name.trim(),
      key: key.toUpperCase(),
      description: typeof description === 'string' ? description.trim() : '',
      organization: req.user!.organization,
      createdBy: req.user!.id,
    });
    return res.status(201).json(project);
  } catch (error) { return next(error); }
});

export default router;
