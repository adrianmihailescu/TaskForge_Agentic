import type { Types } from 'mongoose';
import Project from '../../models/Project.js';
import Task from '../../models/Task.js';

export function makeTaskNumber(projectName: string, sequence: number, taskTitle: string): string {
  const projectPrefix = projectName
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 3)
    .toUpperCase() || 'TSK';
  const taskSlug = taskTitle
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toUpperCase() || 'TASK';
  return `${projectPrefix}-${sequence}-${taskSlug}`;
}

export async function nextProjectTaskSequence(
  organization: Types.ObjectId,
  projectId: Types.ObjectId,
): Promise<number> {
  const project = await Project.findOneAndUpdate(
    { _id: projectId, organization },
    { $inc: { taskSequence: 1 } },
    { new: true },
  ).select('+taskSequence');
  if (!project) throw new Error('Cannot allocate a task number for a missing project.');
  return project.taskSequence;
}

export async function allocateTaskNumber(
  organization: Types.ObjectId,
  projectName: string,
  sequence: number,
  taskTitle: string,
  excludeTaskId?: Types.ObjectId,
): Promise<string> {
  const base = makeTaskNumber(projectName, sequence, taskTitle);
  let candidate = base;
  let suffix = 2;

  while (await Task.exists({
    organization,
    number: candidate,
    ...(excludeTaskId ? { _id: { $ne: excludeTaskId } } : {}),
  })) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}
