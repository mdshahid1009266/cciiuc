import express from "express";
import {
  getAlumni,
  getAlumniById,
  insertAlumni,
  insertManyAlumni,
  editAlumni,
  deleteAlumni,
} from "../controllers/alumniController.js";

const router = express.Router();

// Get all alumni with pagination & filtering
router.get("/", getAlumni);

// Get a single alumni by ID
router.get("/:id", getAlumniById);

// Insert a new alumni
router.post("/", insertAlumni);

// Insert multiple alumni
router.post("/bulk", insertManyAlumni);

// Update an alumni by ID
router.put("/:id", editAlumni);

// Delete an alumni by ID
router.delete("/:id", deleteAlumni);

export default router;
