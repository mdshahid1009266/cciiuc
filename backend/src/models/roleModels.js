import mongoose from 'mongoose';

const RoleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      enum: ['executive', 'alumni', 'member', 'admin', 'superadmin'],
    },
    description: {
      type: String,
      trim: true,
    },
  },
  { timestamps: true },
);
export default mongoose.model('Role', RoleSchema);
