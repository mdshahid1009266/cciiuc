import Role from "../models/roleModels.js";

/**
 * Create a new Role
 */
export const createRole = async (req, res) => {
  try {
    const { name, description } = req.body;

    // Validate input
    if (!name) {
      return res.status(400).json({ success: false, message: "Role name is required" });
    }

    // Check if role already exists
    const existingRole = await Role.findOne({ name: name.trim().toLowerCase() });
    if (existingRole) {
      return res.status(400).json({ success: false, message: "Role already exists" });
    }

    // Create new role
    const role = await Role.create({ name: name.trim(), description });
    res.status(201).json({ success: true, message: "Role created successfully", data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get all roles with filtering, pagination, and sorting
 */
export const getRoles = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = "createdAt", order = "desc", name } = req.query;
    const filter = name ? { name: new RegExp(name, "i") } : {}; // Case-insensitive search

    const roles = await Role.find(filter)
      .sort({ [sortBy]: order === "desc" ? -1 : 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const totalRoles = await Role.countDocuments(filter);

    res.status(200).json({
      success: true,
      total: totalRoles,
      page: Number(page),
      limit: Number(limit),
      data: roles,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Get a single role by ID
 */
export const getRoleById = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: "Role not found" });

    res.status(200).json({ success: true, data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Update a role
 */
export const updateRole = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: "Role name is required" });
    }

    // Ensure role exists
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: "Role not found" });

    // Check if the updated name is already taken
    const existingRole = await Role.findOne({ name: name.trim().toLowerCase(), _id: { $ne: req.params.id } });
    if (existingRole) {
      return res.status(400).json({ success: false, message: "Another role with this name already exists" });
    }

    // Update role
    role.name = name.trim();
    role.description = description;
    await role.save();

    res.status(200).json({ success: true, message: "Role updated successfully", data: role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Delete a role
 */
export const deleteRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: "Role not found" });

    await role.deleteOne();
    res.status(200).json({ success: true, message: "Role deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * Check if a role exists by name
 */
export const checkRoleExists = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) {
      return res.status(400).json({ success: false, message: "Role name is required" });
    }

    const role = await Role.findOne({ name: name.trim().toLowerCase() });
    res.status(200).json({ success: true, exists: !!role });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
