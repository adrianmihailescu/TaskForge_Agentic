import mongoose, { type InferSchemaType } from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  key: { type: String, required: true, uppercase: true, trim: true, minlength: 2, maxlength: 8 },
  description: { type: String, trim: true, maxlength: 2000, default: '' },
  taskSequence: { type: Number, min: 0, default: 0, select: false },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });
projectSchema.index({ organization: 1, key: 1 }, { unique: true });

export type ProjectData = InferSchemaType<typeof projectSchema>;
export default mongoose.model('Project', projectSchema);
