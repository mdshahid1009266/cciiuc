import express from 'express';
import {
  createDesignation,
  deleteDesignation,
  getAllDesignations,
  getDesignationById,
  updateDesignation,
} from '../controllers/designationController.js';

const router = express.Router();

router.post('/', createDesignation);
router.get('/', getAllDesignations);
router.get('/:id', getDesignationById);
router.put('/:id', updateDesignation);
router.delete('/:id', deleteDesignation);

export default router;
