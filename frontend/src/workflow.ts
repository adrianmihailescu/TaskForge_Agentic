import type { UserRole } from './store.js';
import type { Task, TaskStatus } from './types.js';

const transitions: Record<TaskStatus, readonly TaskStatus[]> = {
  Backlog: ['To Do'],
  'To Do': ['In Progress'],
  'In Progress': ['Testing'],
  Testing: ['In Progress', 'Done'],
  Done: ['In Progress'],
};

export function canDropTaskInColumn(
  task: Task,
  target: TaskStatus,
  role: UserRole | undefined,
  userId: string | undefined,
): boolean {
  if (target === task.status)
    return true;
  if (!transitions[task.status].includes(target) || !role)
    return false;
  if (role === 'organization_admin' || role === 'project_manager')
    return true;
  if (role === 'developer') {
    return task.assignee?._id === userId
      && (task.status === 'Backlog' || task.status === 'To Do' || task.status === 'In Progress');
  }
  return role === 'tester' && task.status === 'Testing';
}
