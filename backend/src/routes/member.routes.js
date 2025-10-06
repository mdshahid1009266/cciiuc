import express from 'express';
import {
  approveMemberPayment,
  checkMemberExists,
  createMemberWithPayment,
  deleteMember,
  getAllMembers,
  getMemberById,
  rejectMemberPayment,
  updateMember,
} from '../controllers/membersController.js';

const router = express.Router();

// Create new member (with payment)
router.post('/', createMemberWithPayment);

// Get all members with filters
router.get('/', getAllMembers);

// Get member by ID
router.get('/:id', getMemberById);

// Update member by ID
router.put('/:id', updateMember);

// Delete member by ID
router.delete('/:id', deleteMember);

// Approve member payment
router.put('/:memberId/approve', approveMemberPayment);

// Reject member payment
router.put('/:memberId/reject', rejectMemberPayment);

// Check if member exists by email or studentId (query-based)
router.get('/check/existence', checkMemberExists);

export default router;
