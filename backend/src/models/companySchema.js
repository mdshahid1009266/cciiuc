import mongoose from 'mongoose';

/**
 * Company Schema
 * Stores alumni employment details
 */
const CompanySchema = new mongoose.Schema(
  {
    alumniId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Alumni',
      required: true,
    },
    companyName: { type: String, required: true, trim: true },
    companyWebsite: { type: String, trim: true },
    companyLocation: { type: String, trim: true },
    workType: {
      type: String,
      enum: ['Remote', 'On-site', 'Hybrid'],
      required: true,
    },
    jobTitle: { type: String, required: true, trim: true },
    companyLogo: { type: String, trim: true },
  },
  { timestamps: true },
);

export const Company = mongoose.model('Company', CompanySchema);
