import Company from "../models/companyModel.js";
import mongoose from "mongoose";

// Create a New Company
export const createCompany = async (req, res) => {
  try {
    const { name, industry, location, website, contactEmail } = req.body;

    if (!name || !industry || !location || !contactEmail) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    // Check if the company already exists
    const existingCompany = await Company.findOne({ name });
    if (existingCompany) {
      return res
        .status(400)
        .json({ success: false, message: "Company already exists" });
    }

    const newCompany = await Company.create({
      name,
      industry,
      location,
      website,
      contactEmail,
    });

    res
      .status(201)
      .json({
        success: true,
        message: "Company created successfully",
        data: newCompany,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Companies with Filtering, Pagination & Sorting
export const getAllCompanies = async (req, res) => {
  try {
    const {
      industry,
      location,
      search,
      limit = 10,
      page = 1,
      sortBy = "createdAt",
      order = "desc",
    } = req.query;

    let filter = {};
    if (industry) filter.industry = industry;
    if (location) filter.location = location;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { industry: new RegExp(search, "i") },
      ];
    }

    const companies = await Company.find(filter)
      .sort({ [sortBy]: order === "desc" ? -1 : 1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Company.countDocuments(filter);

    res
      .status(200)
      .json({ success: true, total, page: Number(page), data: companies });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get a Single Company by ID
export const getCompanyById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid company ID" });
    }

    const company = await Company.findById(id);
    if (!company) {
      return res
        .status(404)
        .json({ success: false, message: "Company not found" });
    }

    res.status(200).json({ success: true, data: company });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update a Company
export const updateCompany = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid company ID" });
    }

    const updatedCompany = await Company.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updatedCompany) {
      return res
        .status(404)
        .json({ success: false, message: "Company not found" });
    }

    res
      .status(200)
      .json({
        success: true,
        message: "Company updated successfully",
        data: updatedCompany,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete a Company
export const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid company ID" });
    }

    const deletedCompany = await Company.findByIdAndDelete(id);
    if (!deletedCompany) {
      return res
        .status(404)
        .json({ success: false, message: "Company not found" });
    }

    res
      .status(200)
      .json({ success: true, message: "Company deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Check if a Company Exists
export const checkCompanyExists = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) {
      return res
        .status(400)
        .json({
          success: false,
          message: "Company name query parameter is required",
        });
    }

    const company = await Company.findOne({ name });
    res.status(200).json({ success: true, exists: !!company });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Bulk Insert Companies
export const bulkInsertCompanies = async (req, res) => {
  try {
    const { companies } = req.body;
    if (!Array.isArray(companies) || companies.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid companies data" });
    }

    const insertedCompanies = await Company.insertMany(companies);
    res
      .status(201)
      .json({
        success: true,
        message: "Companies added successfully",
        data: insertedCompanies,
      });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
