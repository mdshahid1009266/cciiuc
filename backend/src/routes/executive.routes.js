import express from "express";
import {
  createExecutive,
  getExecutivesBasedOnRole,
  getExecutives,
  getExecutiveById,
  updateExecutive,
  deleteExecutive,
} from "../controllers/executiveController.js";

const router = express.Router();

// Route for creating a new executive member
router.post("/", createExecutive);

// Route for retrieving executives with dynamic filters (e.g., by roleType and executiveBody)
router.get("/filter", getExecutivesBasedOnRole);

// Route for retrieving all executives with pagination, search, and additional filters
router.get("/", getExecutives);

// Route for retrieving a single executive by ID
router.get("/:id", getExecutiveById);

// Route for updating an executive by ID
router.put("/:id", updateExecutive);

// Route for deleting an executive by ID
router.delete("/:id", deleteExecutive);

export default router;
