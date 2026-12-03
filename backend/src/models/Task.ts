import mongoose, { type InferSchemaType } from 'mongoose';

export const taskStatuses = ['Backlog', 'To Do', 'In Progress', 'Testing', 'Done'] as const;
export type TaskStatus = (typeof taskStatuses)[number];
export const taskPriorities = ['Low', 'Medium', 'High', 'Critical'] as const;
export type TaskPriority = (typeof taskPriorities)[number];

const taskSchema = new mongoose.Schema({
  number: { type: String, required: true, trim: true },
  sequence: { type: Number, required: true, min: 1 },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 5000, default: '' },
  status: { type: String, enum: taskStatuses, default: 'To Do' },
  priority: { type: String, enum: taskPriorities, default: 'Medium' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  attachments: [{
    originalName: { type: String, required: true, trim: true, maxlength: 255 },
    storedName: { type: String, required: true, trim: true },
    mimeType: { type: String, required: true, trim: true, maxlength: 255 },
    size: { type: Number, required: true, min: 0 },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  }],
}, { timestamps: true });

taskSchema.index(
  { organization: 1, number: 1 },
  { unique: true, partialFilterExpression: { number: { $type: 'string' } } },
);
taskSchema.index(
  { organization: 1, project: 1, sequence: 1 },
  { unique: true, partialFilterExpression: { sequence: { $type: 'number' } } },
);

export type TaskData = InferSchemaType<typeof taskSchema>;
export default mongoose.model('Task', taskSchema);
