
const API_URL = (
  process.env.TEST_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export const uniqueEmail = () =>
  `test_${Date.now()}_${Math.random().toString(36).slice(2, 8)}@example.com`;

export const apiRequest = async (
  endpoint,
  { method = "GET", token, cookie, body, headers = {} } = {}
) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  return {
    status: response.status,
    ok: response.ok,
    data,
    headers: response.headers,
  };
};

export const createTestUser = async () => {
  const email = uniqueEmail();
  const password = "Student@12345";

  const registration = await apiRequest("/auth/register", {
    method: "POST",
    body: {
      name: "Test Student",
      email,
      password,
      college: "Test College",
      course: "BCA",
      city: "Kolkata",
    },
  });

  if (!registration.ok) {
    throw new Error(`Registration failed: ${JSON.stringify(registration.data)}`);
  }

  const login = await apiRequest("/auth/login", {
    method: "POST",
    body: { email, password },
  });

  if (!login.ok) {
    throw new Error(`Login failed: ${JSON.stringify(login.data)}`);
  }

  return {
    email,
    password,
    token: login.data?.token || login.data?.data?.token || null,
    cookie: login.headers.get("set-cookie")?.split(";")[0] || null,
  };
};
