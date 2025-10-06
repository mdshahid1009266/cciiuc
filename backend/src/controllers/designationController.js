import designationModel from '../models/designationModel.js';

/**
 * @desc    Create a new designation
 * @route   POST /api/designations
 */
export const createDesignation = async (req, res) => {
  try {
    const { name, code } = req.body;

    const existing = await designationModel.findOne({
      $or: [{ name }],
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Designation name already exists',
      });
    }

    const newDesignation = await designationModel.create({ name, code });
    res.status(201).json({ success: true, data: newDesignation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get all designations
 * @route   GET /api/designations
 */
export const getAllDesignations = async (req, res) => {
  try {
    const designations = await designationModel.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: designations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get a single designation
 * @route   GET /api/designations/:id
 */
export const getDesignationById = async (req, res) => {
  try {
    const designation = await designationModel.findById(req.params.id);
    if (!designation) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    res.status(200).json({ success: true, data: designation });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Update a designation
 * @route   PUT /api/designations/:id
 */
export const updateDesignation = async (req, res) => {
  try {
    const { name, code } = req.body;
    const updated = await designationModel.findByIdAndUpdate(
      req.params.id,
      { name, code },
      { new: true, runValidators: true },
    );
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Delete a designation
 * @route   DELETE /api/designations/:id
 */
export const deleteDesignation = async (req, res) => {
  try {
    const deleted = await designationModel.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Not found' });
    }
    res.status(200).json({ success: true, message: 'Designation deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
