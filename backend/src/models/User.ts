import mongoose, { type HydratedDocument, type InferSchemaType } from 'mongoose';

export const roles = ['organization_admin', 'project_manager', 'developer', 'tester', 'reporter', 'viewer'] as const;
export type UserRole = (typeof roles)[number];

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  role: { type: String, enum: roles, default: 'developer', required: true },
}, { timestamps: true });

export type UserData = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<UserData>;
export default mongoose.model('User', userSchema);
