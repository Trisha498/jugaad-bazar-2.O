
import api from "./api";

const exchangeService = {
  // Create a new exchange request
  createExchange: async (exchangeData) => {
    const response = await api.post("/exchanges", exchangeData);
    return response.data;
  },

  // Get all exchange requests of logged-in user
  getMyExchanges: async (params = {}) => {
    const response = await api.get("/exchanges", { params });
    return response.data;
  },

  // Accept an exchange request
  acceptExchange: async (exchangeId) => {
    const response = await api.patch(
      `/exchanges/${exchangeId}/accept`
    );
    return response.data;
  },

  // Reject an exchange request
  rejectExchange: async (exchangeId) => {
    const response = await api.patch(
      `/exchanges/${exchangeId}/reject`
    );
    return response.data;
  },

  // Cancel an exchange request
  cancelExchange: async (exchangeId) => {
    const response = await api.patch(
      `/exchanges/${exchangeId}/cancel`
    );
    return response.data;
  },

  // Mark exchange as completed
  completeExchange: async (exchangeId) => {
    const response = await api.patch(
      `/exchanges/${exchangeId}/complete`
    );
    return response.data;
  },
};

export default exchangeService;
