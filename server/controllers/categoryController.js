
import mongoose from "mongoose";
import Category from "../models/Category.js";

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const getPublicCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .select("name slug description icon")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch categories.",
    });
  }
};

const getAdminCategories = async (req, res) => {
  try {
    const categories = await Category.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      categories,
    });
  } catch (error) {
    console.error("Admin get categories error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch categories.",
    });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, description = "", icon = "package" } = req.body;

    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Enter a category name with at least 2 characters.",
      });
    }

    const trimmedName = name.trim();

    if (trimmedName.length > 50) {
      return res.status(400).json({
        success: false,
        message: "Category name cannot exceed 50 characters.",
      });
    }

    const slug = createSlug(trimmedName);

    if (!slug) {
      return res.status(400).json({
        success: false,
        message: "Category name must contain letters or numbers.",
      });
    }

    const existing = await Category.findOne({
      $or: [
        { name: { $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } },
        { slug },
      ],
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A category with this name already exists.",
      });
    }

    const category = await Category.create({
      name: trimmedName,
      slug,
      description,
      icon,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Category created successfully.",
      category,
    });
  } catch (error) {
    console.error("Create category error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This category already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create category.",
    });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    const { name, description, icon } = req.body;

    if (name !== undefined) {
      if (
        typeof name !== "string" ||
        name.trim().length < 2 ||
        name.trim().length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Category name must contain 2 to 50 characters.",
        });
      }

      const trimmedName = name.trim();
      const slug = createSlug(trimmedName);

      const duplicate = await Category.findOne({
        _id: { $ne: id },
        $or: [
          { name: { $regex: `^${trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, $options: "i" } },
          { slug },
        ],
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another category already uses this name.",
        });
      }

      category.name = trimmedName;
      category.slug = slug;
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.length > 250) {
        return res.status(400).json({
          success: false,
          message: "Description cannot exceed 250 characters.",
        });
      }

      category.description = description.trim();
    }

    if (icon !== undefined) {
      if (typeof icon !== "string" || icon.length > 40) {
        return res.status(400).json({
          success: false,
          message: "Invalid category icon.",
        });
      }

      category.icon = icon.trim() || "package";
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: "Category updated successfully.",
      category,
    });
  } catch (error) {
    console.error("Update category error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update category.",
    });
  }
};

const toggleCategoryStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category ID.",
      });
    }

    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found.",
      });
    }

    category.isActive = !category.isActive;
    await category.save();

    return res.status(200).json({
      success: true,
      message: category.isActive
        ? "Category activated successfully."
        : "Category deactivated successfully.",
      category,
    });
  } catch (error) {
    console.error("Toggle category status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to change category status.",
    });
  }
};

export {
  getPublicCategories,
  getAdminCategories,
  createCategory,
  updateCategory,
  toggleCategoryStatus,
};
