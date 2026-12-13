
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import api from "../services/api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const extractProducts = (data) => {
    const result =
      data?.wishlist?.products ||
      data?.wishlist?.items ||
      data?.products ||
      data?.items ||
      data?.data?.wishlist?.products ||
      data?.data?.products ||
      data?.data ||
      [];

    if (!Array.isArray(result)) return [];

    return result
      .map((item) => item.product || item)
      .filter((item) => item?._id);
  };

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      return [];
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/wishlist");
      const products = extractProducts(response.data);

      setWishlist(products);
      return products;
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load wishlist."
      );
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isWishlisted = useCallback(
    (productId) =>
      wishlist.some(
        (product) => String(product._id) === String(productId)
      ),
    [wishlist]
  );

  const addToWishlist = useCallback(
    async (productId) => {
      if (!user) {
        return {
          success: false,
          message: "Please login to save products.",
        };
      }

      if (isWishlisted(productId)) {
        return {
          success: true,
          message: "Already in your wishlist.",
        };
      }

      try {
        setError("");

        await api.post(`/wishlist/${productId}`);
        await fetchWishlist();

        return {
          success: true,
          message: "Added to wishlist.",
        };
      } catch (err) {
        return {
          success: false,
          message:
            err.response?.data?.message ||
            "Unable to add product to wishlist.",
        };
      }
    },
    [user, isWishlisted, fetchWishlist]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      try {
        setError("");

        await api.delete(`/wishlist/${productId}`);

        setWishlist((previous) =>
          previous.filter(
            (product) => String(product._id) !== String(productId)
          )
        );

        return {
          success: true,
          message: "Removed from wishlist.",
        };
      } catch (err) {
        return {
          success: false,
          message:
            err.response?.data?.message ||
            "Unable to remove product.",
        };
      }
    },
    []
  );

  const toggleWishlist = useCallback(
    async (productId) =>
      isWishlisted(productId)
        ? removeFromWishlist(productId)
        : addToWishlist(productId),
    [isWishlisted, removeFromWishlist, addToWishlist]
  );

  const value = useMemo(
    () => ({
      wishlist,
      loading,
      error,
      wishlistCount: wishlist.length,
      fetchWishlist,
      isWishlisted,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
    }),
    [
      wishlist,
      loading,
      error,
      fetchWishlist,
      isWishlisted,
      addToWishlist,
      removeFromWishlist,
      toggleWishlist,
    ]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider."
    );
  }

  return context;
}

export default WishlistContext;
