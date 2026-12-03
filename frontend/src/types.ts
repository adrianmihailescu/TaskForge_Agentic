export type TaskStatus = 'Backlog' | 'To Do' | 'In Progress' | 'Testing' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Project {
  _id: string;
  name: string;
  key: string;
  description: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  project: Project | string;
  assignee: { _id: string; name: string; email: string } | null;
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
