import type { TaskStatus } from '../../models/Task.js';
import type { UserRole } from '../../models/User.js';

const transitions: Record<TaskStatus, readonly TaskStatus[]> = {
  Backlog: ['To Do'],
  'To Do': ['In Progress'],
  'In Progress': ['Testing'],
  Testing: ['In Progress', 'Done'],
  Done: ['In Progress'],
};

export function isValidTaskTransition(from: TaskStatus, to: TaskStatus): boolean {
  return transitions[from].includes(to);
}

export function canRoleTransitionTask(
  role: UserRole,
  isAssignee: boolean,
  from: TaskStatus,
  to: TaskStatus,
): boolean {
  if (role === 'organization_admin' || role === 'project_manager') return true;
  if (role === 'developer' && isAssignee) {
    return (from === 'Backlog' && to === 'To Do')
      || (from === 'To Do' && to === 'In Progress')
      || (from === 'In Progress' && to === 'Testing');
  }
  if (role === 'tester') {
    return from === 'Testing' && (to === 'In Progress' || to === 'Done');
  }
  return false;
}
