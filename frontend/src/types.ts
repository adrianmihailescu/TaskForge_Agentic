export type TaskStatus = 'Backlog' | 'To Do' | 'In Progress' | 'Testing' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface ApiRequestOptions extends Omit<RequestInit, 'headers'> {
  token?: string;
  headers?: HeadersInit;
}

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

export interface TaskAttachment {
  _id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  uploadedBy: string;
  createdAt?: string;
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
  attachments: TaskAttachment[];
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
