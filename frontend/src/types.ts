export type TaskStatus = 'Backlog' | 'To Do' | 'In Progress' | 'Testing' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Project {
  _id: string;
  name: string;
  key: string;
  description: string;
}

export interface TaskUser {
  _id: string;
  name: string;
  email: string;
}

export interface UserSummary extends TaskUser {
  role: string;
}

export interface Task {
  _id: string;
  number: string;
  sequence: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  project: Project | string;
  assignee: TaskUser | null;
  createdBy: TaskUser | string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskForm {
  title: string;
  description: string;
  projectId: string;
  priority: TaskPriority;
  status: TaskStatus;
}

export interface ProjectForm {
  name: string;
  key: string;
  description: string;
}

export interface TaskDetailsForm {
  description: string;
  projectId: string;
  assigneeId: string;
}

export interface TaskUpdate {
  description?: string;
  projectId?: string;
  assigneeId?: string | null;
}
