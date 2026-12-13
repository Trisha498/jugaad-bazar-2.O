import Category from "../models/Category.js";

const validateProductCategory = async (req, res, next) => {
  try {
    const rawCategory = req.body.category;

    if (!rawCategory || !String(rawCategory).trim()) {
      return res.status(400).json({
        success: false,
        message: "Please select a product category.",
      });
    }

    const categoryValue = String(rawCategory).trim();

    const category = await Category.findOne({
      $or: [
        { name: { $regex: `^${escapeRegex(categoryValue)}$`, $options: "i" } },
        { slug: categoryValue.toLowerCase() },
      ],
    });

    if (!category) {
      return res.status(400).json({
        success: false,
        message: "Selected category does not exist.",
      });
    }

    if (!category.isActive) {
      return res.status(400).json({
        success: false,
        message: "This category is currently unavailable.",
      });
    }

    // Store the canonical category name in Product.category.
    req.body.category = category.name;

    next();
  } catch (error) {
    next(error);
  }
};

const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

export default validateProductCategory;