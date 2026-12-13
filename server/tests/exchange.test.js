
import { apiRequest, createTestUser } from "./testUtils.js";

describe("Exchange API", () => {
  let user;

  beforeAll(async () => {
    user = await createTestUser();
  });

  test("should reject exchange requests without authentication", async () => {
    const result = await apiRequest("/exchanges/my-exchanges");
    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should fetch exchange requests for authenticated user", async () => {
    const result = await apiRequest("/exchanges/my-exchanges", {
      token: user.token,
      cookie: user.cookie,
    });

    expect(result.status).toBe(200);
  });

  test("should reject exchange creation without authentication", async () => {
    const result = await apiRequest("/exchanges", {
      method: "POST",
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject exchange creation with missing details", async () => {
    const result = await apiRequest("/exchanges", {
      method: "POST",
      token: user.token,
      cookie: user.cookie,
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject invalid exchange ID", async () => {
    const result = await apiRequest(
      "/exchanges/invalid-exchange-id/accept",
      {
        method: "PATCH",
        token: user.token,
        cookie: user.cookie,
        body: {},
      }
    );

    expect(result.status).toBeGreaterThanOrEqual(400);
  });
});
