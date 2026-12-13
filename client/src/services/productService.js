
import api from "./api";

const productServices = {
  getProducts: async (params = {}) => {
    const response = await api.get("/products", { params });
    return response.data;
  },

  getProductById: async (productId) => {
    const response = await api.get(`/products/${productId}`);
    return response.data;
  },

  getMyListings: async (params = {}) => {
    const response = await api.get("/products/my-listings", {
      params,
    });
    return response.data;
  },

  createProduct: async (productData) => {
    const response = await api.post("/products", productData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  updateProduct: async (productId, productData) => {
    const response = await api.patch(
      `/products/${productId}`,
      productData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    return response.data;
  },

  deleteProduct: async (productId) => {
    const response = await api.delete(`/products/${productId}`);
    return response.data;
  },
};

export default productServices;
