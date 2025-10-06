import mongoose from 'mongoose';

/**
 * Alumni Schema
 * Stores former students' professional & academic information
 */
const AlumniSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: true,
      unique: true,
    },
    batch: { type: Number, required: true },
    section: {
      type: String,
      enum: ['AM', 'BM', 'CM', 'DM', 'EM', 'FM', 'GM', 'AF', 'BF', 'CF'],
    },
    skills: [{ type: String, trim: true }],
    jobExperience: { type: String, trim: true },
    socialLinks: {
      facebook: { type: String, trim: true },
      linkedin: { type: String, trim: true },
      portfolio: { type: String, trim: true },
    },
    companyId: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
      },
    ],
    storyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Story',
    },
  },
  { timestamps: true },
);

// export const Alumni = mongoose.model("Alumni", AlumniSchema);
const Alumni = mongoose.model('Alumni', AlumniSchema);
export default Alumni;
