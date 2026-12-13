
import Category from "../models/Category.js";
import normalizeCategory from "./normalizeCategory.js";

const getCategoryFilter = async (category) => {
  if (!category || category === "all") {
    return {};
  }

  const normalizedCategory = normalizeCategory(category);

  const categoryRecord = await Category.findOne({
    name: {
      $regex: `^${normalizedCategory.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      $options: "i",
    },
    isActive: true,
  }).lean();

  return {
    category: categoryRecord
      ? categoryRecord.name
      : normalizedCategory,
  };
};

export default getCategoryFilter;
