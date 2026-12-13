
import api from "./api";

const userService = {
  // Get logged-in user's profile
  getMyProfile: async () => {
    const response = await api.get("/profile");
    return response.data;
  },

  // Update logged-in user's profile
  updateProfile: async (profileData) => {
    const response = await api.patch("/profile", profileData);
    return response.data;
  },

  // Upload profile avatar
  uploadAvatar: async (imageFile) => {
    const formData = new FormData();
    formData.append("avatar", imageFile);

    const response = await api.post("/profile/avatar", formData);
    return response.data;
  },

  // Get another user's public profile
  getPublicProfile: async (userId) => {
    const response = await api.get(`/profile/${userId}`);
    return response.data;
  },

  // Submit college verification request
  requestCollegeVerification: async (verificationData) => {
    const response = await api.post(
      "/profile/verification",
      verificationData
    );
    return response.data;
  },

  // Get college verification status
  getVerificationStatus: async () => {
    const response = await api.get("/profile/verification/status");
    return response.data;
  },

  // Search users
  searchUsers: async (params = {}) => {
    const response = await api.get("/users/search", { params });
    return response.data;
  },
};

export default userService;
