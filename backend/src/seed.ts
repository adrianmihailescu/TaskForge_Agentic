import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import Organization from './models/Organization.js';
import Project from './models/Project.js';
import Task, { type TaskPriority, type TaskStatus } from './models/Task.js';
import User, { type UserRole } from './models/User.js';
import { allocateTaskNumber, nextProjectTaskSequence } from './modules/tasks/taskNumber.js';

if (env.nodeEnv === 'production') {
  throw new Error('Demo seed data is disabled in production.');
}

const demoPassword = process.env.DEMO_PASSWORD || 'TaskForgeDemo123!';
if (demoPassword.length < 12 || demoPassword.length > 72) {
  throw new Error('DEMO_PASSWORD must be between 12 and 72 characters.');
}

const demoUsers: { name: string; email: string; role: UserRole }[] = [
  { name: 'Sample Admin', email: 'admin@taskforge.local', role: 'organization_admin' },
  { name: 'Sample Manager', email: 'manager@taskforge.local', role: 'project_manager' },
  { name: 'Sample Developer', email: 'developer@taskforge.local', role: 'developer' },
  { name: 'Sample Tester', email: 'tester@taskforge.local', role: 'tester' },
  { name: 'Sample Reporter', email: 'reporter@taskforge.local', role: 'reporter' },
  { name: 'Sample Viewer', email: 'viewer@taskforge.local', role: 'viewer' },
];

const demoProjects = [
  { name: 'Website Refresh', key: 'WEB', description: 'Redesign and rebuild the public marketing website.' },
  { name: 'Mobile App', key: 'APP', description: 'Improve the TaskForge mobile experience.' },
  { name: 'Platform Reliability', key: 'OPS', description: 'Improve performance, observability, and reliability.' },
];

interface DemoTask {
  title: string;
  description: string;
  projectKey: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeEmail: string;
}

const demoTasks: DemoTask[] = [
  { title: 'Build responsive project overview', description: 'Create a responsive overview for the project workspace.', projectKey: 'WEB', status: 'In Progress', priority: 'High', assigneeEmail: 'developer@taskforge.local' },
  { title: 'Review navigation accessibility', description: 'Check keyboard navigation and accessible names.', projectKey: 'WEB', status: 'Testing', priority: 'Medium', assigneeEmail: 'tester@taskforge.local' },
  { title: 'Add project search', description: 'Allow users to search projects by name and key.', projectKey: 'WEB', status: 'To Do', priority: 'Medium', assigneeEmail: 'developer@taskforge.local' },
  { title: 'Improve task detail layout', description: 'Make task details easier to scan on smaller screens.', projectKey: 'APP', status: 'Backlog', priority: 'Low', assigneeEmail: 'developer@taskforge.local' },
  { title: 'Verify login error states', description: 'Confirm invalid credentials produce clear feedback.', projectKey: 'APP', status: 'Done', priority: 'High', assigneeEmail: 'tester@taskforge.local' },
  { title: 'Add API health monitoring', description: 'Document and monitor the API health endpoint.', projectKey: 'OPS', status: 'To Do', priority: 'High', assigneeEmail: 'developer@taskforge.local' },
  { title: 'Report slow dashboard loading', description: 'Investigate the dashboard response time on large projects.', projectKey: 'OPS', status: 'Backlog', priority: 'Critical', assigneeEmail: 'reporter@taskforge.local' },
  { title: 'Check release readiness', description: 'Review the completed sample release checklist.', projectKey: 'OPS', status: 'Done', priority: 'Medium', assigneeEmail: 'manager@taskforge.local' },
  { title: 'Plan sprint backlog cleanup', description: 'Identify old and duplicate work items before sprint planning.', projectKey: 'APP', status: 'Backlog', priority: 'Low', assigneeEmail: 'developer@taskforge.local' },
  { title: 'Review notification preferences', description: 'Gather requirements for user-level notification settings.', projectKey: 'WEB', status: 'Backlog', priority: 'Medium', assigneeEmail: 'reporter@taskforge.local' },
  { title: 'Add saved task filters', description: 'Let users save and reuse common task board filters.', projectKey: 'WEB', status: 'To Do', priority: 'Medium', assigneeEmail: 'developer@taskforge.local' },
  { title: 'Add pagination to project tasks', description: 'Paginate task list responses for larger projects.', projectKey: 'OPS', status: 'In Progress', priority: 'High', assigneeEmail: 'developer@taskforge.local' },
  { title: 'Test task drag and drop', description: 'Verify valid transitions and rejected workflow jumps on the board.', projectKey: 'WEB', status: 'Testing', priority: 'High', assigneeEmail: 'tester@taskforge.local' },
  { title: 'Polish mobile onboarding', description: 'Complete the responsive onboarding flow for new workspaces.', projectKey: 'APP', status: 'Done', priority: 'Medium', assigneeEmail: 'tester@taskforge.local' },
];

async function seed(): Promise<void> {
  await mongoose.connect(env.mongoUri);
  try {
    const organization = await Organization.findOneAndUpdate(
      { slug: 'taskforge-demo' },
      { $set: { name: 'TaskForge Demo Workspace' } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const passwordHash = await bcrypt.hash(demoPassword, 12);
    const users = await Promise.all(demoUsers.map((userData) => User.findOneAndUpdate(
      { email: userData.email },
      {
        $set: { ...userData, organization: organization.id, passwordHash },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )));
    const userByEmail = new Map(users.map((user) => [user.email, user]));

    const projects = await Promise.all(demoProjects.map((projectData) => Project.findOneAndUpdate(
      { organization: organization.id, key: projectData.key },
      {
        $set: { ...projectData, organization: organization.id, createdBy: userByEmail.get('admin@taskforge.local')!.id },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    )));
    const projectByKey = new Map(projects.map((project) => [project.key, project]));

    await Promise.all(demoTasks.map(async (taskData) => {
      const project = projectByKey.get(taskData.projectKey)!;
      const assignee = userByEmail.get(taskData.assigneeEmail)!;
      const existingTask = await Task.findOne({
        organization: organization.id,
        project: project.id,
        title: taskData.title,
      }).select('_id sequence');
      const sequence = existingTask?.sequence
        || await nextProjectTaskSequence(organization.id, project.id);
      return Task.findOneAndUpdate(
        { organization: organization.id, project: project.id, title: taskData.title },
        {
          $set: {
            number: await allocateTaskNumber(organization.id, project.name, sequence, taskData.title, existingTask?._id),
            sequence,
            title: taskData.title,
            description: taskData.description,
            status: taskData.status,
            priority: taskData.priority,
            project: project.id,
            organization: organization.id,
            assignee: assignee.id,
            createdBy: userByEmail.get('manager@taskforge.local')!.id,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
    }));

    for (const project of projects) {
      const tasks = await Task.find({ organization: organization.id, project: project.id })
        .sort({ createdAt: 1, _id: 1 })
        .select('_id title number sequence')
        .lean();
      const highestSequence = tasks.reduce(
        (highest, task) => Number.isSafeInteger(task.sequence) && task.sequence > highest ? task.sequence : highest,
        0,
      );
      await Project.updateOne(
        { _id: project.id, organization: organization.id },
        { $max: { taskSequence: highestSequence } },
        { timestamps: false },
      );

      for (const task of tasks) {
        const sequence = Number.isSafeInteger(task.sequence) && task.sequence > 0
          ? task.sequence
          : await nextProjectTaskSequence(organization.id, project.id);
        const number = await allocateTaskNumber(organization.id, project.name, sequence, task.title, task._id);
        if (task.sequence !== sequence || task.number !== number) {
          await Task.updateOne(
            { _id: task._id, organization: organization.id, project: project.id },
            { $set: { sequence, number } },
            { timestamps: false },
          );
        }
      }
    }

    console.log(`Seeded demo workspace with ${users.length} users, ${projects.length} projects, and ${demoTasks.length} tasks.`);
    console.log(`Demo password: ${demoPassword === 'TaskForgeDemo123!' ? 'TaskForgeDemo123!' : '(set in DEMO_PASSWORD)'}`);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error('Failed to seed demo data:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
