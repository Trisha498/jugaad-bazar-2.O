
import cloudinary from "cloudinary";

const cloudinaryInstance = cloudinary.v2;

cloudinaryInstance.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const isConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );

export const uploadToCloudinary = async (
  filePath,
  {
    folder = "jugaad-bazar/products",
    resourceType = "image",
  } = {}
) => {
  if (!isConfigured()) {
    throw new Error("Cloudinary is not configured.");
  }

  if (!filePath) {
    throw new Error("File path is required.");
  }

  const result = await cloudinaryInstance.uploader.upload(
    filePath,
    {
      folder,
      resource_type: resourceType,
      quality: "auto",
      fetch_format: "auto",
    }
  );

  return {
    publicId: result.public_id,
    url: result.secure_url,
    format: result.format,
    width: result.width,
    height: result.height,
    bytes: result.bytes,
  };
};

export const uploadProductImage = (filePath) =>
  uploadToCloudinary(filePath, {
    folder: "jugaad-bazar/products",
  });

export const uploadAvatar = (filePath) =>
  uploadToCloudinary(filePath, {
    folder: "jugaad-bazar/avatars",
  });

export const deleteFromCloudinary = async (
  publicId,
  resourceType = "image"
) => {
  if (!isConfigured()) {
    throw new Error("Cloudinary is not configured.");
  }

  if (!publicId) {
    throw new Error("Cloudinary public ID is required.");
  }

  const result = await cloudinaryInstance.uploader.destroy(
    publicId,
    { resource_type: resourceType }
  );

  return result;
};

export const deleteMultipleCloudinaryFiles = async (
  publicIds = []
) => {
  if (!isConfigured()) {
    throw new Error("Cloudinary is not configured.");
  }

  const validIds = publicIds.filter(Boolean);

  if (!validIds.length) return [];

  const result = await cloudinaryInstance.api.delete_resources(
    validIds,
    { resource_type: "image" }
  );

  return result;
};

export default {
  uploadToCloudinary,
  uploadProductImage,
  uploadAvatar,
  deleteFromCloudinary,
  deleteMultipleCloudinaryFiles,
};
