import mongoose from 'mongoose';

const MemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/.+\@.+\..+/, 'Please provide a valid email address'],
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      validate: {
        validator: v => /^\d{11}$/.test(v),
        message: props =>
          `${props.value} is not a valid 11-digit phone number!`,
      },
    },
    studentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^C\d{6}$/, 'Invalid student ID format'],
    },
    address: { type: String, trim: true },
    semester: { type: String, trim: true },
    bloodGroup: {
      type: String,
      match: [/^(A|B|AB|O)[+-]$/, 'Invalid blood group'],
      trim: true,
    },
    photo: { type: String, trim: true },

    // Payment Reference
    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment', // Linking Payment Schema
      required: true, // Ensures that payment is mandatory for registration
    },

    // Role Reference
    roleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Role', // Linking Role Schema
      required: true,
    },

    // Membership Status (Derived from Payment)
    status: {
      type: String,
      enum: ['Pending', 'Active', 'Rejected'],
      default: 'Pending', // This status can still be used for manual approval stages
    },
  },
  { timestamps: true },
);

// export const Member = mongoose.model("Member", MemberSchema);
const Member = mongoose.model('Member', MemberSchema);
export default Member;
