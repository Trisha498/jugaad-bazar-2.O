
export const isRequired = (value) => {
  return (
    value !== null &&
    value !== undefined &&
    String(value).trim().length > 0
  );
};

export const isValidEmail = (email) => {
  if (typeof email !== "string") return false;

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
};

export const isValidPassword = (password) => {
  if (typeof password !== "string") return false;

  return (
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
};

export const isValidPhone = (phone) => {
  if (typeof phone !== "string") return false;

  return /^[6-9]\d{9}$/.test(phone.trim());
};

export const isValidPrice = (price) => {
  const amount = Number(price);

  return (
    price !== "" &&
    price !== null &&
    price !== undefined &&
    Number.isFinite(amount) &&
    amount >= 0
  );
};

export const isValidImage = (file) => {
  if (!file) return false;

  const allowedTypes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  return allowedTypes.includes(file.type);
};

export const isValidImageSize = (
  file,
  maxSize = 5 * 1024 * 1024
) => {
  return Boolean(file && file.size <= maxSize);
};

export const validateProduct = (product = {}) => {
  const errors = {};

  if (!isRequired(product.title)) {
    errors.title = "Product title is required.";
  }

  if (!isRequired(product.description)) {
    errors.description = "Product description is required.";
  }

  if (!isRequired(product.category)) {
    errors.category = "Please select a category.";
  }

  if (!isRequired(product.condition)) {
    errors.condition = "Please select product condition.";
  }

  if (!isValidPrice(product.price)) {
    errors.price = "Please enter a valid selling price.";
  }

  if (
    product.originalPrice !== undefined &&
    product.originalPrice !== "" &&
    !isValidPrice(product.originalPrice)
  ) {
    errors.originalPrice = "Please enter a valid original price.";
  }

  if (
    product.originalPrice !== undefined &&
    product.originalPrice !== "" &&
    Number(product.originalPrice) < Number(product.price)
  ) {
    errors.originalPrice =
      "Original price cannot be lower than selling price.";
  }

  if (!isRequired(product.listingType)) {
    errors.listingType = "Please select a listing type.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateRegistration = (user = {}) => {
  const errors = {};

  if (!isRequired(user.name)) {
    errors.name = "Name is required.";
  }

  if (!isValidEmail(user.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!isValidPassword(user.password)) {
    errors.password =
      "Password must contain at least 8 characters, uppercase, lowercase and a number.";
  }

  if (
    user.confirmPassword !== undefined &&
    user.password !== user.confirmPassword
  ) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (!isRequired(user.college)) {
    errors.college = "College name is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateLogin = (credentials = {}) => {
  const errors = {};

  if (!isValidEmail(credentials.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!isRequired(credentials.password)) {
    errors.password = "Password is required.";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
