
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  MapPin,
  ArrowUpRight,
  Repeat2,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import "./ProductCard.css";

const API_ORIGIN = (
  api.defaults.baseURL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

function getImageUrl(image) {
  if (!image) return "https://placehold.co/600x450?text=Product";

  const path =
    typeof image === "string"
      ? image
      : image.url || image.path;

  if (!path) return "https://placehold.co/600x450?text=Product";

  if (path.startsWith("http")) return path;

  return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
}

function ProductCard({ product }) {
  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
    loading: authLoading,
  } = useAuth();

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const {
    _id,
    title,
    price,
    originalPrice,
    condition,
    category,
    college,
    listingType,
  } = product;

  const image = getImageUrl(
    product.image || product.images?.[0]
  );

  useEffect(() => {
    let active = true;

    const checkWishlist = async () => {
      if (authLoading || !isAuthenticated || !_id) {
        setIsWishlisted(false);
        return;
      }

      try {
        const response = await api.get(
          `/wishlist/check/${_id}`
        );

        if (active) {
          setIsWishlisted(
            Boolean(response.data?.isWishlisted)
          );
        }
      } catch (error) {
        console.error(
          "Wishlist check failed:",
          error.response?.data || error.message
        );
      }
    };

    checkWishlist();

    return () => {
      active = false;
    };
  }, [_id, isAuthenticated, authLoading, user]);

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (!_id || wishlistLoading) return;

    try {
      setWishlistLoading(true);

      if (isWishlisted) {
        await api.delete(`/wishlist/${_id}`);
        setIsWishlisted(false);
      } else {
        await api.post("/wishlist", {
          productId: _id,
        });

        setIsWishlisted(true);
      }
    } catch (error) {
      console.error(
        "Wishlist update failed:",
        error.response?.data || error.message
      );

      window.alert(
        error.response?.data?.message ||
          "Could not update wishlist. Please try again."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  const categoryName =
    typeof category === "object"
      ? category?.name
      : category;

  const isExchangeAvailable = ["exchange", "both"].includes(
    String(listingType || "").toLowerCase()
  );

  return (
    <article className="product-card">
      <div className="product-image-wrapper">
        <img
          src={image}
          alt={title || "Product"}
          className="product-image"
        />

        <span className="product-condition">
          {condition || "Good"}
        </span>

        <button
          type="button"
          className={`product-wishlist ${
            isWishlisted ? "saved" : ""
          }`}
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          title={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          onClick={handleWishlist}
          disabled={wishlistLoading}
        >
          <Heart
            size={19}
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>

        {isExchangeAvailable && (
          <span className="exchange-tag">
            <Repeat2 size={13} />
            Exchange
          </span>
        )}
      </div>

      <div className="product-info">
        <span className="product-category">
          {categoryName || "College Essentials"}
        </span>

        <Link
          to={`/product/${_id}`}
          className="product-title"
        >
          {title}
        </Link>

        <div className="product-location">
          <MapPin size={14} />
          <span>{college || "College location"}</span>
        </div>

        <div className="product-card-bottom">
          <div className="product-pricing">
            <strong>
              ₹{Number(price || 0).toLocaleString("en-IN")}
            </strong>

            {originalPrice && (
              <del>
                ₹{Number(originalPrice).toLocaleString("en-IN")}
              </del>
            )}
          </div>

          <Link
            to={`/product/${_id}`}
            className="product-view-button"
            aria-label={`View ${title}`}
          >
            <ArrowUpRight size={19} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
