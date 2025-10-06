import mongoose from 'mongoose';
import Alumni from '../models/alumniModels.js';
import Member from '../models/memberModels.js';
import { Story } from '../models/storyModels.js';

// Get all alumni with pagination and filtering
export const getAlumni = async (req, res) => {
  try {
    const { page = 1, limit = 20, roleType, searchTerm } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let filter = {};
    if (roleType) filter.roleType = roleType;
    if (searchTerm) {
      filter.$or = [
        { name: new RegExp(searchTerm, 'i') },
        { email: new RegExp(searchTerm, 'i') },
        { phoneNumber: new RegExp(searchTerm, 'i') },
      ];
    }

    const alumni = await Alumni.find(filter)
      .populate('memberId')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    const total = await Alumni.countDocuments(filter);

    res.status(200).json({
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      data: alumni,
    });
  } catch (error) {
    console.error('Error retrieving alumni:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Get a single alumni by ID
export const getAlumniById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid alumni ID' });
    }

    const alumni = await Alumni.findById(id);
    if (!alumni) return res.status(404).json({ error: 'Alumni not found' });

    res.status(200).json(alumni);
  } catch (error) {
    console.error('Error retrieving alumni:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Insert a new alumni
export const insertAlumni = async (req, res) => {
  try {
    const {
      memberId,
      batch,
      section,
      skills,
      jobExperience,
      socialLinks,
      companyId,
      storyId,
    } = req.body;

    // 1. Check if Member Exists
    const member = await Member.findById(memberId);
    if (!member) {
      return res
        .status(404)
        .json({ success: false, message: 'Member not found' });
    }

    // 2. Check if Already an Alumni
    const existingAlumni = await Alumni.findOne({ memberId });
    if (existingAlumni) {
      return res
        .status(400)
        .json({ success: false, message: 'This member is already an alumni' });
    }

    // 3. Optionally verify story existence
    if (storyId) {
      const story = await Story.findById(storyId);
      if (!story) {
        return res
          .status(404)
          .json({ success: false, message: 'Story not found' });
      }
    }

    // 4. Create Alumni
    const alumni = await Alumni.create({
      memberId,
      batch,
      section,
      skills,
      jobExperience,
      socialLinks,
      companyId,
      storyId: storyId || null,
    });

    res.status(201).json({
      success: true,
      message: 'Alumni created successfully',
      data: alumni,
    });
  } catch (error) {
    console.error('Create Alumni Error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Insert multiple alumni
export const insertManyAlumni = async (req, res) => {
  try {
    const alumniList = req.body;
    if (!Array.isArray(alumniList) || alumniList.length === 0) {
      return res.status(400).json({ message: 'Invalid input data' });
    }

    const insertedAlumni = await Alumni.insertMany(alumniList);
    res
      .status(201)
      .json({ message: 'Alumni added successfully', data: insertedAlumni });
  } catch (error) {
    console.error('Error inserting alumni:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Update an alumni by ID
export const editAlumni = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid alumni ID' });
    }

    const updatedAlumni = await Alumni.findByIdAndUpdate(id, req.body, {
      new: true,
    });
    if (!updatedAlumni)
      return res.status(404).json({ error: 'Alumni not found' });

    res
      .status(200)
      .json({ message: 'Alumni updated successfully', data: updatedAlumni });
  } catch (error) {
    console.error('Error updating alumni:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

// Delete an alumni by ID
export const deleteAlumni = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid alumni ID' });
    }

    const deletedAlumni = await Alumni.findByIdAndDelete(id);
    if (!deletedAlumni)
      return res.status(404).json({ error: 'Alumni not found' });

    res.status(200).json({ message: 'Alumni deleted successfully' });
  } catch (error) {
    console.error('Error deleting alumni:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};
