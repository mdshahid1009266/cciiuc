import Payment from "../models/paymentModels.js";
import Member from "../models/memberModels.js";

/**
 * Create a new payment entry
 */
export const createPayment = async (req, res) => {
  try {
    const { memberId, transactionId, amount, paymentStatus } = req.body;

    // Validate required fields
    if (!memberId || !transactionId || !amount) {
      return res.status(400).json({
        success: false,
        message: "All fields (memberId, transactionId, amount) are required",
      });
    }

    // Check if member exists
    const member = await Member.findById(memberId);
    if (!member) {
      return res
        .status(404)
        .json({ success: false, message: "Member not found" });
    }

    // Check if payment with the same transactionId exists
    const existingPayment = await Payment.findOne({ transactionId });
    if (existingPayment) {
      return res.status(400).json({
        success: false,
        message: "Payment with this transaction ID already exists",
      });
    }

    // Create new payment record
    const newPayment = await Payment.create({
      member: memberId,
      transactionId,
      amount,
      paymentStatus: paymentStatus || "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Payment recorded successfully",
      data: newPayment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get all payments with pagination, filtering, and sorting
 */
export const getAllPayments = async (req, res) => {
  try {
    const {
      memberId,
      paymentStatus,
      sortBy = "createdAt",
      order = "desc",
      page = 1,
      limit = 10,
    } = req.query;

    let filter = {};
    if (memberId) filter.member = memberId;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const options = {
      sort: { [sortBy]: order === "desc" ? -1 : 1 },
      skip: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
    };

    const payments = await Payment.find(filter, null, options).populate(
      "member",
      "name email"
    );
    const total = await Payment.countDocuments(filter);

    res
      .status(200)
      .json({ success: true, total, page: Number(page), data: payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get a single payment by ID
 */
export const getPaymentById = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.paymentId).populate(
      "member",
      "name email"
    );

    if (!payment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    res.status(200).json({ success: true, data: payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update payment details
 */
export const updatePayment = async (req, res) => {
  try {
    const { transactionId, amount, paymentStatus } = req.body;

    const updatedPayment = await Payment.findByIdAndUpdate(
      req.params.paymentId,
      { transactionId, amount, paymentStatus },
      { new: true, runValidators: true }
    );

    if (!updatedPayment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    res
      .status(200)
      .json({
        success: true,
        message: "Payment updated successfully",
        data: updatedPayment,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Delete a payment
 */
export const deletePayment = async (req, res) => {
  try {
    const deletedPayment = await Payment.findByIdAndDelete(
      req.params.paymentId
    );

    if (!deletedPayment) {
      return res
        .status(404)
        .json({ success: false, message: "Payment not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "Payment deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Check if a payment exists by transaction ID
 */
export const checkPaymentExists = async (req, res) => {
  try {
    const { transactionId } = req.query;
    if (!transactionId) {
      return res
        .status(400)
        .json({ success: false, message: "Transaction ID is required" });
    }

    const payment = await Payment.findOne({ transactionId });
    const exists = payment ? true : false;

    res.status(200).json({ success: true, exists });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
