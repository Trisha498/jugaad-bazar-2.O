
const normalizeCategory = (category) => {
  if (!category || typeof category !== "string") {
    return "";
  }

  const cleanedCategory = category
    .trim()
    .replace(/\s+/g, " ");

  const legacyCategories = {
    books: "Books",
    notes: "Notes",
    electronics: "Electronics",
    stationery: "Stationery",
    fashion: "Fashion",
    "college essentials": "College Essentials",
    sports: "Sports",
    other: "Other",
  };

  return (
    legacyCategories[cleanedCategory.toLowerCase()] ||
    cleanedCategory
  );
};

export default normalizeCategory;
