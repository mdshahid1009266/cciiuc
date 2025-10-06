import mongoose from 'mongoose';
import Member from '../models/memberModels.js';
import { Payment } from '../models/paymentModel.js';

/**
 * Create a New Member (Application)
 * Initially, the member is stored with "Pending" status.
 */
export const createMemberWithPayment = async (req, res) => {
  const {
    name,
    email,
    phoneNumber,
    studentId,
    address,
    semester,
    bloodGroup,
    photo,
    roleId,
    // Payment Fields
    paymentMobileNumber,
    attachment,
    paymentType,
    paymentDate,
    paymentAmount,
    paymentTrxId,
  } = req.body;

  try {
    const existingMember = await Member.findOne({ studentId });
    if (existingMember) {
      return res.status(409).json({
        message: `A member with student ID ${studentId} already exists.`,
        member: existingMember,
      });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Step 1: Create Payment
      const paymentData = {
        paymentMobileNumber,
        attachment,
        paymentType,
        paymentDate: new Date(paymentDate),
        paymentAmount,
        paymentStatus: 'Pending',
      };

      if (paymentType !== 'In-Hand') {
        paymentData.paymentTrxId = paymentTrxId;
      }

      const paymentDoc = new Payment(paymentData);
      await paymentDoc.save({ session });
      const paymentId = paymentDoc._id;

      // Step 2: Create Member
      const newMember = await Member.create(
        [
          {
            name,
            email,
            phoneNumber,
            studentId,
            address,
            semester,
            bloodGroup,
            photo,
            paymentId,
            roleId,
          },
        ],
        { session },
      );

      await session.commitTransaction();
      session.endSession();

      return res.status(201).json({
        message: 'Member and payment created successfully',
        member: newMember[0],
      });
    } catch (innerErr) {
      await session.abortTransaction();
      session.endSession();

      return res.status(500).json({ message: 'Transaction failed' });
    }
  } catch (err) {
    console.error('Error checking existing member:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};
/**
 * Get All Members with Filtering & Pagination
 */
export const getAllMembers = async (req, res) => {
  try {
    const { status, limit = 10, page = 1, search } = req.query;

    let filter = {};
    if (status) filter.status = status; // Filter by status if provided

    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { studentId: new RegExp(search, 'i') },
      ];
    }

    const members = await Member.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Member.countDocuments(filter);

    res
      .status(200)
      .json({ success: true, total, page: Number(page), data: members });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get a Single Member by ID
 */
export const getMemberById = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) {
      return res
        .status(404)
        .json({ success: false, message: 'Member not found' });
    }
    res.status(200).json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update a Member's Details (excluding status updates)
 */
export const updateMember = async (req, res) => {
  try {
    const updatedMember = await Member.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updatedMember) {
      return res
        .status(404)
        .json({ success: false, message: 'Member not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Member updated successfully',
      data: updatedMember,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Delete a Member and associated Payment record
 */
export const deleteMember = async (req, res) => {
  try {
    const deletedMember = await Member.findByIdAndDelete(req.params.id);
    if (!deletedMember) {
      return res
        .status(404)
        .json({ success: false, message: 'Member not found' });
    }

    await Payment.findOneAndDelete({ member: deletedMember._id });

    res.status(200).json({
      success: true,
      message: 'Member and associated payment record deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Approve Member Payment and Activate Membership
 */
export const approveMemberPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.memberId);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      });
    }
    if (payment.paymentStatus !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: 'Payment not in pending status',
      });
    }
    await Member.findByIdAndUpdate(req.params.memberId, { status: 'Active' });
    await Payment.findByIdAndUpdate(
      req.params.memberId,
      { paymentStatus: 'Approved' },
      { new: true },
    );

    res.status(200).json({
      success: true,
      message: 'Member payment approved and activated',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Reject Member Payment and Remove Member
 */
export const rejectMemberPayment = async (req, res) => {
  try {
    const payment = await Payment.findOne({ member: req.params.memberId });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      });
    }

    await Member.findByIdAndDelete(req.params.memberId);
    await Payment.findOneAndDelete({ member: req.params.memberId });

    res.status(200).json({
      success: true,
      message: 'Member removed due to rejected payment',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Check if a Member Exists by ID or Email
 */
export const checkMemberExists = async (req, res) => {
  try {
    const { studentId, email } = req.query;

    if (!studentId && !email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either studentId or email to check.',
      });
    }

    const member = await Member.findOne({
      $or: [studentId ? { studentId } : null, email ? { email } : null].filter(
        Boolean,
      ), // removes null entries
    });

    res.status(200).json({ success: true, exists: !!member, member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
