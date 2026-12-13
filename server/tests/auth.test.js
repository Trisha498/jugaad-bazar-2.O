
import { apiRequest, createTestUser, uniqueEmail } from "./testUtils.js";

describe("Authentication API", () => {
  let user;

  beforeAll(async () => {
    user = await createTestUser();
  });

  test("should register a new student", async () => {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: {
        name: "New Student",
        email: uniqueEmail(),
        password: "Student@12345",
        college: "Test College",
        course: "BCA",
        city: "Kolkata",
      },
    });

    expect(result.status).toBe(201);
  });

  test("should reject registration with missing fields", async () => {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: { email: uniqueEmail() },
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject duplicate email registration", async () => {
    const result = await apiRequest("/auth/register", {
      method: "POST",
      body: {
        name: "Duplicate Student",
        email: user.email,
        password: user.password,
        college: "Test College",
        course: "BCA",
        city: "Kolkata",
      },
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should login with valid credentials", async () => {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: { email: user.email, password: user.password },
    });

    expect(result.status).toBe(200);
  });

  test("should reject invalid login credentials", async () => {
    const result = await apiRequest("/auth/login", {
      method: "POST",
      body: { email: user.email, password: "WrongPassword123" },
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should return current user when authenticated", async () => {
    const result = await apiRequest("/auth/me", {
      token: user.token,
      cookie: user.cookie,
    });

    expect(result.status).toBe(200);
  });

  test("should reject current user request without authentication", async () => {
    const result = await apiRequest("/auth/me");
    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should logout authenticated user", async () => {
    const result = await apiRequest("/auth/logout", {
      method: "POST",
      token: user.token,
      cookie: user.cookie,
    });

    expect(result.status).toBeGreaterThanOrEqual(200);
    expect(result.status).toBeLessThan(300);
  });
});
