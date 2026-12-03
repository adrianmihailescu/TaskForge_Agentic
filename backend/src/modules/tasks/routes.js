import { Router } from 'express';
import Project from '../../models/Project.js';
import Task, { taskPriorities, taskStatuses } from '../../models/Task.js';
import User from '../../models/User.js';
import { requireRole } from '../../middleware/auth.js';

const router = Router();
const populateTask = (query) => query.populate('project', 'name key').populate('assignee', 'name email');
const managers = ['organization_admin', 'project_manager'];
const staff = [...managers, 'developer', 'tester', 'reporter'];

router.get('/', async (req, res, next) => {
  try {
    const filter = { organization: req.user.organization };
    if (req.query.projectId) filter.project = req.query.projectId;
    const tasks = await populateTask(Task.find(filter).sort({ updatedAt: -1 })).lean();
    return res.json(tasks);
  } catch (error) { return next(error); }
});

router.post('/', requireRole(...staff), async (req, res, next) => {
  try {
    const { title, description = '', projectId, priority = 'Medium', status = 'To Do', assigneeId } = req.body;
    if (typeof title !== 'string' || !title.trim() || typeof projectId !== 'string') {
      return res.status(400).json({ message: 'A task title and project are required.' });
    }
    if (!taskPriorities.includes(priority) || !taskStatuses.includes(status)) {
      return res.status(400).json({ message: 'Task priority or status is invalid.' });
    }
    if (assigneeId && !managers.includes(req.user.role)) {
      return res.status(403).json({ message: 'Only managers can assign tasks.' });
    }
    const project = await Project.findOne({ _id: projectId, organization: req.user.organization }).select('_id');
    if (!project) return res.status(404).json({ message: 'Project not found in your organization.' });
    let assignee = null;
    if (assigneeId) {
      assignee = await User.findOne({ _id: assigneeId, organization: req.user.organization }).select('_id');
      if (!assignee) return res.status(400).json({ message: 'Assignee must belong to your organization.' });
    }
    const task = await Task.create({
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      project: project.id,
      organization: req.user.organization,
      priority,
      status,
      assignee: assignee?.id || null,
      createdBy: req.user.id,
    });
    return res.status(201).json(await populateTask(Task.findById(task.id)));
  } catch (error) { return next(error); }
});

router.patch('/:id', requireRole(...staff), async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, organization: req.user.organization });
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    const patch = req.body;
    const fields = Object.keys(patch);
    const allowedFields = ['title', 'description', 'priority', 'status', 'assigneeId'];
    if (!fields.length || fields.some((field) => !allowedFields.includes(field))) {
      return res.status(400).json({ message: 'Only task title, description, priority, status, and assignee can be updated.' });
    }
    const isManager = managers.includes(req.user.role);
    if (!isManager && (req.user.role === 'viewer' || (req.user.role === 'developer' && task.assignee?.toString() !== req.user.id))) {
      return res.status(403).json({ message: 'Only managers or the assigned developer can update this task.' });
    }
    if (req.user.role === 'tester' && fields.some((field) => field !== 'status')) {
      return res.status(403).json({ message: 'Testers can only update task status.' });
    }
    if (req.user.role === 'reporter' && fields.some((field) => !['title', 'description'].includes(field))) {
      return res.status(403).json({ message: 'Reporters can only edit task title and description.' });
    }
    if (patch.status !== undefined) {
      if (!taskStatuses.includes(patch.status)) return res.status(400).json({ message: 'Task status is invalid.' });
      if (req.user.role === 'tester' && !['Testing', 'Done'].includes(patch.status)) {
        return res.status(403).json({ message: 'Testers can move tasks only to Testing or Done.' });
      }
    }
    if (patch.priority !== undefined && !taskPriorities.includes(patch.priority)) {
      return res.status(400).json({ message: 'Task priority is invalid.' });
    }
    if (patch.title !== undefined && (typeof patch.title !== 'string' || !patch.title.trim())) {
      return res.status(400).json({ message: 'Task title cannot be empty.' });
    }

    for (const field of ['title', 'description', 'priority', 'status']) {
      if (patch[field] !== undefined) task[field] = typeof patch[field] === 'string' ? patch[field].trim() : patch[field];
    }
    if (patch.assigneeId !== undefined) {
      if (!isManager) return res.status(403).json({ message: 'Only managers can reassign tasks.' });
      const assignee = patch.assigneeId
        ? await User.findOne({ _id: patch.assigneeId, organization: req.user.organization }).select('_id')
        : null;
      if (patch.assigneeId && !assignee) return res.status(400).json({ message: 'Assignee must belong to your organization.' });
      task.assignee = assignee?.id || null;
    }
    await task.save();
    return res.json(await populateTask(Task.findById(task.id)));
  } catch (error) { return next(error); }
});

export default router;
