
import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
import uploadToCloudinary from "../utils/uploadToCloudinary.js";

const legacyCategories = [
  "Books",
  "Notes",
  "Electronics",
  "Stationery",
  "Fashion",
  "College Essentials",
  "Sports",
  "Other",
];

const conditionMap = {
  new: "new",
  "like new": "like-new",
  "like-new": "like-new",
  good: "good",
  fair: "fair",
  used: "used",
};

const listingTypeMap = {
  sale: "sale",
  exchange: "exchange",
  both: "both",
};

const statusValues = {
  available: ["available", "Available"],
  reserved: ["reserved", "Reserved"],
  sold: ["sold", "Sold"],
  removed: ["removed", "Removed"],
};

// Upload images to Cloudinary.
const getUploadedImages = async (files = []) => {
  if (!files.length) return [];

  const uploadedImages = await Promise.all(
    files.map((file) =>
      uploadToCloudinary(
        file.buffer,
        "jugaad-bazaar/products"
      )
    )
  );

  return uploadedImages.map((image) => image.secure_url);
};

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const normalizeCondition = (value) =>
  conditionMap[String(value || "").trim().toLowerCase()] || null;

const normalizeListingType = (value) =>
  listingTypeMap[String(value || "").trim().toLowerCase()] || null;

const populateSeller = (query) =>
  query.populate(
    "seller",
    "name avatar college city ratingAverage ratingCount isVerified"
  );

const resolveCategoryName = async (value) => {
  const categoryValue = String(value || "").trim();

  if (!categoryValue) {
    throw new Error("Please select a product category.");
  }

  const category = await Category.findOne({
    $or: [
      {
        name: {
          $regex: `^${escapeRegex(categoryValue)}$`,
          $options: "i",
        },
      },
      { slug: categoryValue.toLowerCase() },
    ],
  });

  if (category) {
    if (!category.isActive) {
      throw new Error("This category is currently inactive.");
    }

    return category.name;
  }

  const legacyMatch = legacyCategories.find(
    (item) => item.toLowerCase() === categoryValue.toLowerCase()
  );

  if (legacyMatch) return legacyMatch;

  throw new Error("Please select a valid active category.");
};

const resolveCategoryFilter = async (value) => {
  const categoryValue = String(value || "").trim();

  if (!categoryValue) return null;

  const category = await Category.findOne({
    $or: [
      {
        name: {
          $regex: `^${escapeRegex(categoryValue)}$`,
          $options: "i",
        },
      },
      { slug: categoryValue.toLowerCase() },
    ],
  });

  if (category) {
    if (!category.isActive) {
      return { category: "__NO_MATCHING_CATEGORY__" };
    }

    return {
      category: {
        $regex: `^${escapeRegex(category.name)}$`,
        $options: "i",
      },
    };
  }

  const legacyMatch = legacyCategories.find(
    (item) => item.toLowerCase() === categoryValue.toLowerCase()
  );

  if (legacyMatch) {
    return {
      category: {
        $regex: `^${escapeRegex(legacyMatch)}$`,
        $options: "i",
      },
    };
  }

  return { category: "__NO_MATCHING_CATEGORY__" };
};

const handleCategoryError = (error, res) => {
  const messages = [
    "Please select a product category.",
    "This category is currently inactive.",
    "Please select a valid active category.",
  ];

  if (!messages.includes(error.message)) return false;

  res.status(400).json({
    success: false,
    message: error.message,
  });

  return true;
};

const isRemoved = (product) =>
  statusValues.removed.includes(product.status);

const isUnavailableForEditing = (product) =>
  [
    ...statusValues.reserved,
    ...statusValues.sold,
    ...statusValues.removed,
  ].includes(product.status);

// CREATE PRODUCT
export const createProduct = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      condition,
      price,
      originalPrice,
      college,
      city,
      listingType,
    } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      !condition ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required product fields.",
      });
    }

    if (
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 120
    ) {
      return res.status(400).json({
        success: false,
        message: "Product title must contain 3 to 120 characters.",
      });
    }

    if (
      typeof description !== "string" ||
      description.trim().length < 10 ||
      description.trim().length > 3000
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must contain 10 to 3000 characters.",
      });
    }

    const normalizedCondition = normalizeCondition(condition);

    if (!normalizedCondition) {
      return res.status(400).json({
        success: false,
        message: "Invalid product condition.",
      });
    }

    const normalizedListingType = normalizeListingType(
      listingType || "sale"
    );

    if (!normalizedListingType) {
      return res.status(400).json({
        success: false,
        message: "Invalid listing type.",
      });
    }

    const sellingPrice = Number(price);

    const original =
      originalPrice === "" || originalPrice == null
        ? null
        : Number(originalPrice);

    if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid selling price.",
      });
    }

    if (
      original !== null &&
      (!Number.isFinite(original) || original < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid original price.",
      });
    }

    const categoryName = await resolveCategoryName(category);

    if (!req.files?.length) {
      return res.status(400).json({
        success: false,
        message: "Please upload at least one product image.",
      });
    }

    if (req.files.length > 5) {
      return res.status(400).json({
        success: false,
        message: "Maximum 5 product images are allowed.",
      });
    }

    const images = await getUploadedImages(req.files);

    const product = await Product.create({
      title: title.trim(),
      description: description.trim(),
      category: categoryName,
      condition: normalizedCondition,
      price: sellingPrice,
      originalPrice: original,
      images,
      seller: req.user._id,
      college: college?.trim() || req.user.college || "",
      city: city?.trim() || req.user.city || "",
      listingType: normalizedListingType,
      status: "available",
    });

    const populatedProduct = await populateSeller(
      Product.findById(product._id)
    );

    return res.status(201).json({
      success: true,
      message: "Product listed successfully.",
      product: populatedProduct,
    });
  } catch (error) {
    if (handleCategoryError(error, res)) return;
    next(error);
  }
};

// GET ALL PRODUCTS
export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      condition,
      minPrice,
      maxPrice,
      college,
      city,
      listingType,
      sort = "newest",
      page = 1,
      limit = 12,
    } = req.query;

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 12));

    const filter = {
      status: { $in: statusValues.available },
    };

    if (search?.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
      ];
    }

    if (category?.trim()) {
      Object.assign(filter, await resolveCategoryFilter(category));
    }

    if (condition) {
      const normalizedCondition = normalizeCondition(condition);

      if (!normalizedCondition) {
        return res.status(400).json({
          success: false,
          message: "Invalid product condition filter.",
        });
      }

      const legacyCondition = {
        new: ["new", "New"],
        "like-new": ["like-new", "Like New"],
        good: ["good", "Good"],
        fair: ["fair", "Fair"],
        used: ["used", "Used"],
      };

      filter.condition = {
        $in: legacyCondition[normalizedCondition],
      };
    }

    if (listingType) {
      const normalizedListingType = normalizeListingType(listingType);

      if (!normalizedListingType) {
        return res.status(400).json({
          success: false,
          message: "Invalid listing type filter.",
        });
      }

      const legacyListingType = {
        sale: ["sale", "Sale"],
        exchange: ["exchange", "Exchange"],
        both: ["both", "Both"],
      };

      filter.listingType = {
        $in: [
          ...legacyListingType[normalizedListingType],
          "both",
          "Both",
        ],
      };
    }

    if (college?.trim()) {
      filter.college = {
        $regex: escapeRegex(college.trim()),
        $options: "i",
      };
    }

    if (city?.trim()) {
      filter.city = {
        $regex: escapeRegex(city.trim()),
        $options: "i",
      };
    }

    const priceFilter = {};

    if (minPrice !== undefined && minPrice !== "") {
      const min = Number(minPrice);

      if (!Number.isFinite(min) || min < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid minimum price.",
        });
      }

      priceFilter.$gte = min;
    }

    if (maxPrice !== undefined && maxPrice !== "") {
      const max = Number(maxPrice);

      if (!Number.isFinite(max) || max < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid maximum price.",
        });
      }

      priceFilter.$lte = max;
    }

    if (
      priceFilter.$gte !== undefined &&
      priceFilter.$lte !== undefined &&
      priceFilter.$gte > priceFilter.$lte
    ) {
      return res.status(400).json({
        success: false,
        message: "Minimum price cannot exceed maximum price.",
      });
    }

    if (Object.keys(priceFilter).length) {
      filter.price = priceFilter;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      "price-low": { price: 1 },
      "price-high": { price: -1 },
      popular: { views: -1, createdAt: -1 },
    };

    const sortBy = sortOptions[sort] || sortOptions.newest;
    const skip = (currentPage - 1) * pageLimit;

    const [products, total] = await Promise.all([
      populateSeller(
        Product.find(filter)
          .sort(sortBy)
          .skip(skip)
          .limit(pageLimit)
      ),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      products,
      pagination: {
        total,
        page: currentPage,
        limit: pageLimit,
        totalPages: Math.ceil(total / pageLimit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE PRODUCT
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: id,
        status: { $nin: statusValues.removed },
      },
      { $inc: { views: 1 } },
      { new: true }
    ).populate(
      "seller",
      "name avatar college city bio ratingAverage ratingCount isVerified"
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PRODUCT
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product || isRemoved(product)) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to update this product.",
      });
    }

    if (isUnavailableForEditing(product)) {
      return res.status(400).json({
        success: false,
        message: "This product cannot be edited in its current status.",
      });
    }

    const {
      title,
      description,
      category,
      condition,
      price,
      originalPrice,
      college,
      city,
      listingType,
      keepImages,
    } = req.body;

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length < 3 ||
        title.trim().length > 120
      ) {
        return res.status(400).json({
          success: false,
          message: "Product title must contain 3 to 120 characters.",
        });
      }

      product.title = title.trim();
    }

    if (description !== undefined) {
      if (
        typeof description !== "string" ||
        description.trim().length < 10 ||
        description.trim().length > 3000
      ) {
        return res.status(400).json({
          success: false,
          message: "Description must contain 10 to 3000 characters.",
        });
      }

      product.description = description.trim();
    }

    if (category !== undefined) {
      product.category = await resolveCategoryName(category);
    }

    if (condition !== undefined) {
      const normalizedCondition = normalizeCondition(condition);

      if (!normalizedCondition) {
        return res.status(400).json({
          success: false,
          message: "Invalid product condition.",
        });
      }

      product.condition = normalizedCondition;
    }

    if (price !== undefined) {
      const updatedPrice = Number(price);

      if (!Number.isFinite(updatedPrice) || updatedPrice < 0) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid selling price.",
        });
      }

      product.price = updatedPrice;
    }

    if (originalPrice !== undefined) {
      const updatedOriginal =
        originalPrice === "" || originalPrice === null
          ? null
          : Number(originalPrice);

      if (
        updatedOriginal !== null &&
        (!Number.isFinite(updatedOriginal) || updatedOriginal < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid original price.",
        });
      }

      product.originalPrice = updatedOriginal;
    }

    if (college !== undefined) {
      if (typeof college !== "string" || college.length > 120) {
        return res.status(400).json({
          success: false,
          message: "Invalid college name.",
        });
      }

      product.college = college.trim();
    }

    if (city !== undefined) {
      if (typeof city !== "string" || city.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Invalid city.",
        });
      }

      product.city = city.trim();
    }

    if (listingType !== undefined) {
      const normalizedListingType = normalizeListingType(listingType);

      if (!normalizedListingType) {
        return res.status(400).json({
          success: false,
          message: "Invalid listing type.",
        });
      }

      product.listingType = normalizedListingType;
    }

    // Retain selected existing images.
    if (keepImages !== undefined) {
      let retainedImages;

      try {
        retainedImages =
          typeof keepImages === "string"
            ? JSON.parse(keepImages)
            : keepImages;
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid image selection.",
        });
      }

      if (
        !Array.isArray(retainedImages) ||
        !retainedImages.every((image) => typeof image === "string")
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid image selection.",
        });
      }

      const allowedExistingImages = product.images || [];

      const hasForeignImage = retainedImages.some(
        (image) => !allowedExistingImages.includes(image)
      );

      if (hasForeignImage) {
        return res.status(400).json({
          success: false,
          message: "Invalid existing image reference.",
        });
      }

      product.images = retainedImages;
    }

    const uploadedFiles = req.files || [];

    if (product.images.length + uploadedFiles.length > 5) {
      return res.status(400).json({
        success: false,
        message: "Maximum 5 product images are allowed.",
      });
    }

    const newImages = await getUploadedImages(uploadedFiles);

    product.images = [...product.images, ...newImages];

    if (product.images.length === 0) {
      return res.status(400).json({
        success: false,
        message: "A product must have at least one image.",
      });
    }

    await product.save();

    const updatedProduct = await populateSeller(
      Product.findById(product._id)
    );

    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product: updatedProduct,
    });
  } catch (error) {
    if (handleCategoryError(error, res)) return;
    next(error);
  }
};

// SOFT DELETE PRODUCT
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product || isRemoved(product)) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    if (product.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to remove this product.",
      });
    }

    if (statusValues.reserved.includes(product.status)) {
      return res.status(400).json({
        success: false,
        message: "A reserved product cannot be removed.",
      });
    }

    product.status = "removed";
    await product.save();

    return res.status(200).json({
      success: true,
      message: "Product removed successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// GET LOGGED-IN USER'S PRODUCTS
export const getMyProducts = async (req, res, next) => {
  try {
    const products = await populateSeller(
      Product.find({
        seller: req.user._id,
        status: { $nin: statusValues.removed },
      }).sort({ createdAt: -1 })
    );

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

// Both route names are supported.
export const getMyListings = getMyProducts;
