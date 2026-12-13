
import Product from "../models/Product.js";

const normalize = (value) =>
  String(value || "").trim().toLowerCase();

const getProductSellerId = (product) =>
  String(product.seller?._id || product.seller);

export const getSimilarProducts = async (
  productId,
  limit = 8
) => {
  const product = await Product.findById(productId).lean();

  if (!product) {
    throw new Error("Product not found.");
  }

  const safeLimit = Math.min(20, Math.max(1, Number(limit) || 8));

  const similarProducts = await Product.find({
    _id: { $ne: productId },
    status: { $in: ["available", "Available"] },
    $or: [
      { category: product.category },
      { college: product.college },
    ],
  })
    .populate("seller", "name avatar college ratingAverage")
    .sort({ createdAt: -1 })
    .limit(safeLimit)
    .lean();

  return similarProducts;
};

export const getRecommendedProducts = async ({
  user = null,
  limit = 12,
} = {}) => {
  const safeLimit = Math.min(30, Math.max(1, Number(limit) || 12));

  const filter = {
    status: { $in: ["available", "Available"] },
  };

  if (user?._id) {
    filter.seller = { $ne: user._id };
  }

  const products = await Product.find(filter)
    .populate("seller", "name avatar college ratingAverage")
    .sort({ views: -1, createdAt: -1 })
    .limit(safeLimit * 3)
    .lean();

  if (!user) {
    return products.slice(0, safeLimit);
  }

  const preferredCollege = normalize(user.college);

  const rankedProducts = products
    .map((product) => {
      let score = 0;

      if (
        preferredCollege &&
        normalize(product.college) === preferredCollege
      ) {
        score += 5;
      }

      if (product.isFeatured) {
        score += 3;
      }

      score += Math.min(Number(product.views || 0) / 100, 3);

      return {
        ...product,
        recommendationScore: score,
      };
    })
    .sort(
      (a, b) =>
        b.recommendationScore - a.recommendationScore
    );

  return rankedProducts.slice(0, safeLimit);
};

export const getTrendingProducts = async (limit = 8) => {
  const safeLimit = Math.min(20, Math.max(1, Number(limit) || 8));

  return Product.find({
    status: { $in: ["available", "Available"] },
  })
    .populate("seller", "name avatar college")
    .sort({ views: -1, createdAt: -1 })
    .limit(safeLimit)
    .lean();
};

export const getCollegeRecommendations = async (
  college,
  limit = 8
) => {
  if (!college || !String(college).trim()) {
    return [];
  }

  const safeLimit = Math.min(20, Math.max(1, Number(limit) || 8));

  return Product.find({
    college: {
      $regex: `^${String(college).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
      $options: "i",
    },
    status: { $in: ["available", "Available"] },
  })
    .populate("seller", "name avatar")
    .sort({ views: -1, createdAt: -1 })
    .limit(safeLimit)
    .lean();
};

export default {
  getSimilarProducts,
  getRecommendedProducts,
  getTrendingProducts,
  getCollegeRecommendations,
};
