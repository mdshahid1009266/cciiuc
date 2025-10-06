import designationModel from '../models/designationModel.js';
import { Executive } from '../models/executiveModels.js';
import Member from '../models/memberModels.js';
import roleModels from '../models/roleModels.js';
import { getPagination } from '../utils/getPagination.js';

/**
 * Create a new Executive Member
 */
export const createExecutive = async (req, res) => {
  try {
    const { memberId, roleId, designationId, executiveBody } = req.body;

    // Check if the member exists
    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    // Check if member is already an executive
    const alreadyExecutive = await Executive.findOne({ memberId });
    if (alreadyExecutive) {
      return res
        .status(400)
        .json({ message: 'Member is already an executive' });
    }

    // Validate role and designation
    const role = await roleModels.findById(roleId);
    const designation = await designationModel.findById(designationId);
    if (!role || !designation) {
      return res.status(400).json({ message: 'Invalid role or designation' });
    }

    // Create Executive
    const newExecutive = await Executive.create({
      memberId,
      roleId,
      designationId,
      executiveBody,
    });

    return res.status(201).json({
      message: 'Executive created successfully',
      executive: newExecutive,
    });
  } catch (error) {
    console.error('Error creating executive:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

/**
 * Get executives based on filters
 */
export const getExecutivesBasedOnRole = async (req, res) => {
  try {
    const { executiveBody } = req.query;
    let filter = {};
    if (executiveBody) filter.executiveBody = executiveBody;

    const executives = await Executive.find(filter)
      .populate('memberId')
      .populate('roleId')
      .populate('designationId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalExecutives: executives.length,
      data: executives,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get all executives with pagination and search
 */
export const getExecutives = async (req, res) => {
  try {
    const { page, limit, searchTerm, filters } = req.query;
    const { skip, pageSize, pageNumber } = getPagination(page, limit);

    let filter = {};

    if (filters) {
      const parsedFilters = JSON.parse(filters);
      Object.entries(parsedFilters).forEach(([key, value]) => {
        if (value) filter[key] = value;
      });
    }

    // Optional search in member info
    let memberMatch = {};
    if (searchTerm?.trim()) {
      memberMatch = {
        $or: [
          { name: new RegExp(searchTerm, 'i') },
          { email: new RegExp(searchTerm, 'i') },
          { phoneNumber: new RegExp(searchTerm, 'i') },
        ],
      };
    }

    const executives = await Executive.find(filter)
      .populate({
        path: 'memberId',
        match: memberMatch,
      })
      .populate('roleId')
      .populate('designationId')
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    const total = await Executive.countDocuments(filter);

    res.status(200).json({
      success: true,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
      totalExecutives: total,
      data: executives.filter(e => e.memberId), // Filter out unmatched members
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get Executive by ID
 */
export const getExecutiveById = async (req, res) => {
  try {
    const executive = await Executive.findById(req.params.id)
      .populate('memberId')
      .populate('roleId')
      .populate('designationId');

    if (!executive) {
      return res
        .status(404)
        .json({ success: false, message: 'Executive not found' });
    }

    res.status(200).json({ success: true, data: executive });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update Executive
 */
export const updateExecutive = async (req, res) => {
  try {
    const executive = await Executive.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      },
    ).populate('memberId roleId designationId');

    if (!executive) {
      return res
        .status(404)
        .json({ success: false, message: 'Executive not found' });
    }

    res.status(200).json({ success: true, data: executive });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * Delete Executive
 */
export const deleteExecutive = async (req, res) => {
  try {
    const executive = await Executive.findByIdAndDelete(req.params.id);
    if (!executive) {
      return res
        .status(404)
        .json({ success: false, message: 'Executive not found' });
    }

    res
      .status(200)
      .json({ success: true, message: 'Executive deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
