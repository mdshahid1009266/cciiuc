import express from 'express';
import {
  checkRoleExists,
  createRole,
  deleteRole,
  getRoleById,
  getRoles,
  updateRole,
} from '../controllers/roleController.js';

const router = express.Router();

// Get all roles with pagination, filtering, and sorting
router.get('/', getRoles);

// Check if a role exists by name
router.get('/check', checkRoleExists);

// Get a single role by ID
router.get('/:id', getRoleById);

// Create a new role
router.post('/', createRole);

// Update a role by ID
router.put('/:id', updateRole);

// Delete a role by ID
router.delete('/:id', deleteRole);

export default router;
