
const isValidDate = (date) => {
  const parsed = new Date(date);
  return !Number.isNaN(parsed.getTime());
};

export const formatDate = (date, options = {}) => {
  if (!date || !isValidDate(date)) return "N/A";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...options,
  }).format(new Date(date));
};

export const formatDateTime = (date) => {
  if (!date || !isValidDate(date)) return "N/A";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));
};

export const formatTime = (date) => {
  if (!date || !isValidDate(date)) return "N/A";

  return new Intl.DateTimeFormat("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));
};

export const getRelativeTime = (date) => {
  if (!date || !isValidDate(date)) return "Unknown";

  const now = Date.now();
  const timestamp = new Date(date).getTime();
  const difference = now - timestamp;

  if (difference < 0) return formatDate(date);

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  if (days < 30) {
    return `${Math.floor(days / 7)} weeks ago`;
  }

  if (days < 365) {
    return `${Math.floor(days / 30)} months ago`;
  }

  return `${Math.floor(days / 365)} years ago`;
};

export const isToday = (date) => {
  if (!date || !isValidDate(date)) return false;

  const today = new Date();
  const target = new Date(date);

  return (
    today.getDate() === target.getDate() &&
    today.getMonth() === target.getMonth() &&
    today.getFullYear() === target.getFullYear()
  );
};

export const isPastDate = (date) => {
  if (!date || !isValidDate(date)) return false;

  return new Date(date).getTime() < Date.now();
};

export const getCurrentDate = () => {
  return new Date().toISOString().split("T")[0];
};

export default formatDate;
