import mongoose from 'mongoose';

export const roles = ['organization_admin', 'project_manager', 'developer', 'tester', 'reporter', 'viewer'];

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  role: { type: String, enum: roles, default: 'developer', required: true },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
