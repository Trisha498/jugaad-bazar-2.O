
export const cn = (...classes) => {
  return classes.filter(Boolean).join(" ");
};

export const capitalize = (value = "") => {
  if (typeof value !== "string" || !value) return "";

  return value.charAt(0).toUpperCase() + value.slice(1);
};

export const capitalizeWords = (value = "") => {
  if (typeof value !== "string") return "";

  return value
    .trim()
    .split(/\s+/)
    .map(capitalize)
    .join(" ");
};

export const truncateText = (text = "", limit = 100) => {
  if (typeof text !== "string") return "";

  if (text.length <= limit) return text;

  return `${text.slice(0, limit).trim()}...`;
};

export const getInitials = (name = "") => {
  if (typeof name !== "string" || !name.trim()) return "U";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
};

export const getId = (item) => {
  return item?._id || item?.id || "";
};

export const getErrorMessage = (
  error,
  fallback = "Something went wrong. Please try again."
) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
};

export const getArrayFromResponse = (response, key) => {
  if (Array.isArray(response)) return response;

  if (key && Array.isArray(response?.[key])) {
    return response[key];
  }

  if (key && Array.isArray(response?.data?.[key])) {
    return response.data[key];
  }

  if (Array.isArray(response?.data)) {
    return response.data;
  }

  return [];
};

export const debounce = (callback, delay = 400) => {
  let timeoutId;

  const debouncedFunction = (...args) => {
    clearTimeout(timeoutId);

    timeoutId = setTimeout(() => {
      callback(...args);
    }, delay);
  };

  debouncedFunction.cancel = () => {
    clearTimeout(timeoutId);
  };

  return debouncedFunction;
};

export const generateSlug = (value = "") => {
  if (typeof value !== "string") return "";

  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

export const sortByDate = (
  items = [],
  field = "createdAt",
  direction = "desc"
) => {
  if (!Array.isArray(items)) return [];

  return [...items].sort((a, b) => {
    const first = new Date(a?.[field] || 0).getTime();
    const second = new Date(b?.[field] || 0).getTime();

    return direction === "asc"
      ? first - second
      : second - first;
  });
};

export const filterBySearch = (
  items = [],
  search = "",
  fields = []
) => {
  if (!Array.isArray(items)) return [];

  const query = search.trim().toLowerCase();

  if (!query) return items;

  return items.filter((item) =>
    fields.some((field) =>
      String(item?.[field] || "")
        .toLowerCase()
        .includes(query)
    )
  );
};

export const getImageUrl = (image) => {
  if (!image) return "";

  if (typeof image === "string") {
    if (/^https?:\/\//i.test(image)) return image;

    const origin = (
      import.meta.env.VITE_API_URL || "http://localhost:5000/api"
    ).replace(/\/api\/?$/, "");

    return `${origin}/${image.replace(/^\/+/, "")}`;
  }

  return image.url || image.path || "";
};

export const copyToClipboard = async (text) => {
  if (!text || !navigator.clipboard) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(String(text));
    return true;
  } catch {
    return false;
  }
};

export const sleep = (milliseconds = 500) => {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
};
