
import api from "./api";

const authServices = {
  // Register a new student
  register: async (userData) => {
    const response = await api.post("/auth/register", userData);
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    return response.data;
  },

  // Logout user
  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },

  // Get currently logged-in user
  getCurrentUser: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  // Check authentication status
  checkAuth: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};

export default authServices;
