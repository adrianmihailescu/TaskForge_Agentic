import { Router } from 'express';
import Project from '../../models/Project.js';
import Task, { taskPriorities, taskStatuses, type TaskPriority, type TaskStatus } from '../../models/Task.js';
import User from '../../models/User.js';
import { requireRole } from '../../middleware/auth.js';
import { canRoleTransitionTask, isValidTaskTransition } from './workflow.js';
import { allocateTaskNumber, nextProjectTaskSequence } from './taskNumber.js';

interface CreateTaskBody {
  title?: unknown;
  description?: unknown;
  projectId?: unknown;
  priority?: unknown;
  status?: unknown;
  assigneeId?: unknown;
}

interface TaskPatch {
  title?: unknown;
  description?: unknown;
  priority?: unknown;
  status?: unknown;
  projectId?: unknown;
  assigneeId?: unknown;
}

const router = Router();
const populateTask = (query: ReturnType<typeof Task.findById>) =>
  query.populate('project', 'name key').populate('assignee', 'name email').populate('createdBy', 'name email');
const managers = ['organization_admin', 'project_manager'] as const;
const staff = [...managers, 'developer', 'tester', 'reporter'] as const;

router.get('/', async (req, res, next) => {
  try {
    const filter: { organization: typeof req.user extends undefined ? never : NonNullable<typeof req.user>['organization']; project?: string } = {
      organization: req.user!.organization,
    };
    if (req.query.projectId !== undefined) {
      if (typeof req.query.projectId !== 'string') return res.status(400).json({ message: 'projectId must be a string.' });
      filter.project = req.query.projectId;
    }
    const tasks = await Task.find(filter).sort({ updatedAt: -1 })
      .populate('project', 'name key').populate('assignee', 'name email').populate('createdBy', 'name email').lean();
    return res.json(tasks);
  } catch (error) { return next(error); }
});

router.post<{}, unknown, CreateTaskBody>('/', requireRole(...staff), async (req, res, next) => {
  try {
    const { title, description = '', projectId, priority = 'Medium', status = 'To Do', assigneeId } = req.body;
    if (typeof title !== 'string' || !title.trim() || typeof projectId !== 'string') {
      return res.status(400).json({ message: 'A task title and project are required.' });
    }
    if (typeof priority !== 'string' || !taskPriorities.includes(priority as TaskPriority)
      || typeof status !== 'string' || !taskStatuses.includes(status as TaskStatus)) {
      return res.status(400).json({ message: 'Task priority or status is invalid.' });
    }
    if (status !== 'Backlog' && status !== 'To Do') {
      return res.status(400).json({ message: 'New tasks must start in Backlog or To Do.' });
    }
    if (assigneeId && !managers.includes(req.user!.role as (typeof managers)[number])) {
      return res.status(403).json({ message: 'Only managers can assign tasks.' });
    }
    const project = await Project.findOne({ _id: projectId, organization: req.user!.organization }).select('_id name');
    if (!project) return res.status(404).json({ message: 'Project not found in your organization.' });
    let assignee = null;
    if (typeof assigneeId === 'string') {
      assignee = await User.findOne({ _id: assigneeId, organization: req.user!.organization }).select('_id');
      if (!assignee) return res.status(400).json({ message: 'Assignee must belong to your organization.' });
    } else if (assigneeId !== undefined && assigneeId !== null) {
      return res.status(400).json({ message: 'Assignee ID must be a string.' });
    }
    const sequence = await nextProjectTaskSequence(req.user!.organization, project.id);
    const task = await Task.create({
      number: await allocateTaskNumber(req.user!.organization, project.name, sequence, title.trim()),
      sequence,
      title: title.trim(),
      description: typeof description === 'string' ? description.trim() : '',
      project: project.id,
      organization: req.user!.organization,
      priority: priority as TaskPriority,
      status: status as TaskStatus,
      assignee: assignee?.id || null,
      createdBy: req.user!.id,
    });
    return res.status(201).json(await populateTask(Task.findById(task.id)));
  } catch (error) { return next(error); }
});

router.patch<{ id: string }, unknown, TaskPatch>('/:id', requireRole(...staff), async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, organization: req.user!.organization });
    if (!task) return res.status(404).json({ message: 'Task not found.' });

    const patch = req.body;
    const fields = Object.keys(patch);
    const allowedFields = ['title', 'description', 'priority', 'status', 'projectId', 'assigneeId'];
    if (!fields.length || fields.some((field) => !allowedFields.includes(field))) {
      return res.status(400).json({ message: 'Only task title, description, priority, status, project, and assignee can be updated.' });
    }
    const isManager = managers.includes(req.user!.role as (typeof managers)[number]);
    if (!isManager && (req.user!.role === 'viewer' || (req.user!.role === 'developer' && task.assignee?.toString() !== req.user!.id))) {
      return res.status(403).json({ message: 'Only managers or the assigned developer can update this task.' });
    }
    if (req.user!.role === 'tester' && fields.some((field) => field !== 'status')) {
      return res.status(403).json({ message: 'Testers can only update task status.' });
    }
    if (req.user!.role === 'reporter' && fields.some((field) => !['title', 'description'].includes(field))) {
      return res.status(403).json({ message: 'Reporters can only edit task title and description.' });
    }
    if (patch.status !== undefined) {
      if (typeof patch.status !== 'string' || !taskStatuses.includes(patch.status as TaskStatus)) {
        return res.status(400).json({ message: 'Task status is invalid.' });
      }
      if (patch.status !== task.status) {
        const nextStatus = patch.status as TaskStatus;
        if (!isValidTaskTransition(task.status, nextStatus)) {
          return res.status(409).json({ message: `Tasks cannot move directly from ${task.status} to ${nextStatus}.` });
        }
        const isAssignee = task.assignee?.toString() === req.user!.id;
        if (!canRoleTransitionTask(req.user!.role, isAssignee, task.status, nextStatus)) {
          return res.status(403).json({ message: `Your role cannot move tasks from ${task.status} to ${nextStatus}.` });
        }
      }
    }
    if (patch.priority !== undefined && (typeof patch.priority !== 'string' || !taskPriorities.includes(patch.priority as TaskPriority))) {
      return res.status(400).json({ message: 'Task priority is invalid.' });
    }
    if (patch.title !== undefined && (typeof patch.title !== 'string' || !patch.title.trim())) {
      return res.status(400).json({ message: 'Task title cannot be empty.' });
    }
    if (patch.description !== undefined && typeof patch.description !== 'string') {
      return res.status(400).json({ message: 'Task description must be a string.' });
    }
    let destinationProject = null;
    if (patch.projectId !== undefined) {
      if (!isManager) return res.status(403).json({ message: 'Only managers can move tasks between projects.' });
      if (typeof patch.projectId !== 'string') return res.status(400).json({ message: 'Project ID must be a string.' });
      destinationProject = await Project.findOne({
        _id: patch.projectId,
        organization: req.user!.organization,
      }).select('_id name');
      if (!destinationProject) return res.status(404).json({ message: 'Project not found in your organization.' });
    }

    const titleChanged = typeof patch.title === 'string' && patch.title.trim() !== task.title;
    const projectChanged = Boolean(destinationProject && !destinationProject.id.equals(task.project));
    if (typeof patch.title === 'string') task.title = patch.title.trim();
    if (typeof patch.description === 'string') task.description = patch.description.trim();
    if (typeof patch.priority === 'string') task.priority = patch.priority as TaskPriority;
    if (typeof patch.status === 'string') task.status = patch.status as TaskStatus;
    if (destinationProject) task.project = destinationProject.id;
    if (titleChanged || projectChanged) {
      if (projectChanged && destinationProject) {
        task.sequence = await nextProjectTaskSequence(req.user!.organization, destinationProject.id);
      }
      const currentProject = destinationProject || await Project.findOne({
        _id: task.project,
        organization: req.user!.organization,
      }).select('name');
      if (!currentProject) return res.status(404).json({ message: 'Project not found in your organization.' });
      task.number = await allocateTaskNumber(req.user!.organization, currentProject.name, task.sequence, task.title, task._id);
    }
    if (patch.assigneeId !== undefined) {
      if (!isManager) return res.status(403).json({ message: 'Only managers can reassign tasks.' });
      if (patch.assigneeId !== null && typeof patch.assigneeId !== 'string') {
        return res.status(400).json({ message: 'Assignee ID must be a string or null.' });
      }
      const assignee = typeof patch.assigneeId === 'string'
        ? await User.findOne({ _id: patch.assigneeId, organization: req.user!.organization }).select('_id')
        : null;
      if (patch.assigneeId && !assignee) return res.status(400).json({ message: 'Assignee must belong to your organization.' });
      task.assignee = assignee?.id || null;
    }
    await task.save();
    return res.json(await populateTask(Task.findById(task.id)));
  } catch (error) { return next(error); }
});

export default router;
