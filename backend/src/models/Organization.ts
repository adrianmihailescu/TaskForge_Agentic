import mongoose, { type InferSchemaType } from 'mongoose';

const organizationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
}, { timestamps: true });

export type OrganizationData = InferSchemaType<typeof organizationSchema>;
export default mongoose.model('Organization', organizationSchema);
