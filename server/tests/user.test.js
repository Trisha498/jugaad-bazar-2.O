
import { apiRequest, createTestUser } from "./testUtils.js";

describe("User and Profile API", () => {
  let user;

  beforeAll(async () => {
    user = await createTestUser();
  });

  test("should return authenticated user information", async () => {
    const result = await apiRequest("/auth/me", {
      token: user.token,
      cookie: user.cookie,
    });

    expect(result.status).toBe(200);
  });

  test("should reject profile access without authentication", async () => {
    const result = await apiRequest("/profile/me");
    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject profile update without authentication", async () => {
    const result = await apiRequest("/profile", {
      method: "PATCH",
      body: {
        name: "Updated Test Student",
        bio: "Testing profile update",
      },
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject attempts to change protected account fields", async () => {
    const result = await apiRequest("/profile", {
      method: "PATCH",
      token: user.token,
      cookie: user.cookie,
      body: {
        role: "admin",
        isBlocked: true,
      },
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });
});
