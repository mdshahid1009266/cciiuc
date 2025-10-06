import mongoose from 'mongoose';

/**
 * Executive Schema
 * Links Members to Executive Roles & Designations
 */
const ExecutiveSchema = new mongoose.Schema(
  {
    memberId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Member',
      required: true,
      unique: true, // A member can hold only one executive position at a time
    },
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Role',
      required: true,
    },
    designationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Designation', // Reference to Designation Schema
      required: true,
    },
    executiveBody: {
      type: Number,
      required: true,
      min: [2020, 'Invalid executive body year'], // Ensures a valid year
    },
  },
  { timestamps: true },
);

export const Executive = mongoose.model('Executive', ExecutiveSchema);
