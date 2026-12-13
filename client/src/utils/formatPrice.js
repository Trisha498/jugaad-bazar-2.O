
export const formatPrice = (price, options = {}) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "₹0";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
    ...options,
  }).format(amount);
};

export const formatCompactPrice = (price) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "₹0";

  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }

  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}K`;
  }

  return formatPrice(amount);
};

export const calculateDiscount = (originalPrice, sellingPrice) => {
  const original = Number(originalPrice);
  const selling = Number(sellingPrice);

  if (
    !Number.isFinite(original) ||
    !Number.isFinite(selling) ||
    original <= 0 ||
    selling < 0 ||
    selling >= original
  ) {
    return 0;
  }

  return Math.round(((original - selling) / original) * 100);
};

export const calculateSavings = (originalPrice, sellingPrice) => {
  const original = Number(originalPrice);
  const selling = Number(sellingPrice);

  if (
    !Number.isFinite(original) ||
    !Number.isFinite(selling)
  ) {
    return 0;
  }

  return Math.max(0, original - selling);
};

export const formatSavings = (originalPrice, sellingPrice) => {
  return formatPrice(
    calculateSavings(originalPrice, sellingPrice)
  );
};

export default formatPrice;
