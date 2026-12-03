import mongoose from 'mongoose';

export const taskStatuses = ['Backlog', 'To Do', 'In Progress', 'Testing', 'Done'];
export const taskPriorities = ['Low', 'Medium', 'High', 'Critical'];

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 200 },
  description: { type: String, trim: true, maxlength: 5000, default: '' },
  status: { type: String, enum: taskStatuses, default: 'To Do' },
  priority: { type: String, enum: taskPriorities, default: 'Medium' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
