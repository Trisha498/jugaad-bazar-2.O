
import { apiRequest, createTestUser } from "./testUtils.js";

describe("Review API", () => {
  let user;

  beforeAll(async () => {
    user = await createTestUser();
  });

  test("should reject review access without authentication", async () => {
    const result = await apiRequest("/reviews");
    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject review creation without authentication", async () => {
    const result = await apiRequest("/reviews", {
      method: "POST",
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject review creation with missing details", async () => {
    const result = await apiRequest("/reviews", {
      method: "POST",
      token: user.token,
      cookie: user.cookie,
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject review with invalid transaction ID", async () => {
    const result = await apiRequest("/reviews", {
      method: "POST",
      token: user.token,
      cookie: user.cookie,
      body: {
        rating: 5,
        comment: "Good experience",
        order: "invalid-order-id",
      },
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });
});
