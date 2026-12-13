
import api from "./api";

const orderService = {
  // Create a purchase order
  createOrder: async (orderData) => {
    const response = await api.post("/orders", orderData);
    return response.data;
  },

  // Get buyer's orders
  getMyOrders: async (params = {}) => {
    const response = await api.get("/orders", { params });
    return response.data;
  },

  // Get seller's incoming orders
  getMySales: async (params = {}) => {
    const response = await api.get("/orders/my-sales", { params });
    return response.data;
  },

  // Accept an order
  acceptOrder: async (orderId) => {
    const response = await api.patch(
      `/orders/${orderId}/accept`
    );
    return response.data;
  },

  // Reject an order
  rejectOrder: async (orderId) => {
    const response = await api.patch(
      `/orders/${orderId}/reject`
    );
    return response.data;
  },

  // Cancel an order
  cancelOrder: async (orderId) => {
    const response = await api.patch(
      `/orders/${orderId}/cancel`
    );
    return response.data;
  },

  // Complete an order
  completeOrder: async (orderId) => {
    const response = await api.patch(
      `/orders/${orderId}/complete`
    );
    return response.data;
  },
};

export default orderService;
