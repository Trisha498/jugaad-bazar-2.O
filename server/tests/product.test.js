
import { apiRequest, createTestUser } from "./testUtils.js";

describe("Product API", () => {
  let user;

  beforeAll(async () => {
    user = await createTestUser();
  });

  test("should fetch marketplace products", async () => {
    const result = await apiRequest("/products");
    expect(result.status).toBe(200);
  });

  test("should fetch product categories", async () => {
    const result = await apiRequest("/categories");
    expect(result.status).toBe(200);
  });

  test("should reject product creation without authentication", async () => {
    const result = await apiRequest("/products", {
      method: "POST",
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject product creation with missing fields", async () => {
    const result = await apiRequest("/products", {
      method: "POST",
      token: user.token,
      cookie: user.cookie,
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject an invalid product ID", async () => {
    const result = await apiRequest("/products/invalid-product-id");
    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should fetch the user's listings", async () => {
    const result = await apiRequest("/products/my-listings", {
      token: user.token,
      cookie: user.cookie,
    });

    expect(result.status).toBe(200);
  });
});
