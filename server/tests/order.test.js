
import { apiRequest, createTestUser } from "./testUtils.js";

describe("Order API", () => {
  let buyer;

  beforeAll(async () => {
    buyer = await createTestUser();
  });

  test("should reject fetching orders without authentication", async () => {
    const result = await apiRequest("/orders/my-orders");
    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should fetch orders for authenticated user", async () => {
    const result = await apiRequest("/orders/my-orders", {
      token: buyer.token,
      cookie: buyer.cookie,
    });

    expect(result.status).toBe(200);
  });

  test("should reject order creation without authentication", async () => {
    const result = await apiRequest("/orders", {
      method: "POST",
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject order creation without product details", async () => {
    const result = await apiRequest("/orders", {
      method: "POST",
      token: buyer.token,
      cookie: buyer.cookie,
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });

  test("should reject invalid order ID", async () => {
    const result = await apiRequest("/orders/invalid-order-id/cancel", {
      method: "PATCH",
      token: buyer.token,
      cookie: buyer.cookie,
      body: {},
    });

    expect(result.status).toBeGreaterThanOrEqual(400);
  });
});
