
export const APP_NAME = "Jugaad Bazar";

export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const PRODUCT_CONDITIONS = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
];

export const LISTING_TYPES = [
  { value: "sale", label: "For Sale" },
  { value: "exchange", label: "Exchange" },
  { value: "both", label: "Sale or Exchange" },
];

export const PRODUCT_STATUS = {
  AVAILABLE: "available",
  RESERVED: "reserved",
  SOLD: "sold",
  REMOVED: "removed",
};

export const ORDER_STATUS = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
};

export const EXCHANGE_STATUS = {
  PENDING: "pending",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
};

export const NOTIFICATION_TYPES = {
  ORDER: "ORDER",
  EXCHANGE: "EXCHANGE",
  MESSAGE: "NEW_MESSAGE",
  REVIEW: "REVIEW",
  SYSTEM: "SYSTEM",
};

export const DEFAULT_CATEGORIES = [
  "Books",
  "Notes",
  "Electronics",
  "Stationery",
  "Fashion",
  "College Essentials",
  "Sports",
  "Other",
];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 12,
  MAX_LIMIT: 100,
};

export const UPLOAD_LIMITS = {
  MAX_IMAGES: 5,
  MAX_IMAGE_SIZE: 5 * 1024 * 1024,
  ACCEPTED_IMAGE_TYPES: [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ],
};

export const USER_ROLES = {
  STUDENT: "student",
  ADMIN: "admin",
};

export const VERIFICATION_STATUS = {
  UNVERIFIED: "unverified",
  PENDING: "pending",
  VERIFIED: "verified",
  REJECTED: "rejected",
};

export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  REGISTER: "/register",
  MARKETPLACE: "/marketplace",
  SELL: "/sell",
  DASHBOARD: "/dashboard",
  PROFILE: "/profile",
  WISHLIST: "/wishlist",
  ORDERS: "/orders",
  MY_ORDERS: "/my-orders",
  EXCHANGES: "/exchanges",
  MY_EXCHANGES: "/my-exchanges",
  CHAT: "/chat",
  NOTIFICATIONS: "/notifications",
  VERIFICATION: "/verification",
  ADMIN: "/admin",
};
