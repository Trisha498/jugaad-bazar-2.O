
const DEFAULT_TIMEOUT = 15000;

export const apiRequest = async (
  url,
  {
    method = "GET",
    headers = {},
    body,
    timeout = DEFAULT_TIMEOUT,
  } = {}
) => {
  if (!url || typeof url !== "string") {
    throw new Error("A valid API URL is required.");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    timeout
  );

  try {
    const response = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...headers,
      },
      body:
        body === undefined
          ? undefined
          : typeof body === "string"
            ? body
            : JSON.stringify(body),
      signal: controller.signal,
    });

    const contentType = response.headers.get("content-type") || "";

    const data = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const error = new Error(
        data?.message ||
          data?.error ||
          `External API request failed: ${response.status}`
      );

      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("External API request timed out.");
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
};

export const getApi = (url, options = {}) =>
  apiRequest(url, { ...options, method: "GET" });

export const postApi = (url, body, options = {}) =>
  apiRequest(url, { ...options, method: "POST", body });

export const putApi = (url, body, options = {}) =>
  apiRequest(url, { ...options, method: "PUT", body });

export const deleteApi = (url, options = {}) =>
  apiRequest(url, { ...options, method: "DELETE" });

export default apiRequest;
