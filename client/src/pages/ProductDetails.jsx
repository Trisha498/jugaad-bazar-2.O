
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  MessageCircle,
  ShoppingBag,
  Repeat2,
  MapPin,
  GraduationCap,
  Package,
  Eye,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  Share2,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./ProductDetails.css";

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http")) return image;

  const baseURL = api.defaults.baseURL.replace(/\/api\/?$/, "");
  return `${baseURL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const normalize = (value = "") =>
  String(value).toLowerCase().replaceAll("-", " ");

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requesting, setRequesting] = useState(false);
  const [chatting, setChatting] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/products/${id}`);
      const data = response.data || {};

      const item =
        data.product ||
        data.data?.product ||
        data.data ||
        data;

      if (!item?._id) {
        throw new Error("Product could not be found.");
      }

      setProduct(item);
      setSelectedImage(0);

      if (item.category) {
        try {
          const relatedResponse = await api.get("/products", {
            params: {
              category: item.category,
              limit: 5,
              sort: "newest",
            },
          });

          const relatedData = relatedResponse.data || {};
          const list =
            relatedData.products ||
            relatedData.data?.products ||
            [];

          setRelatedProducts(
            (Array.isArray(list) ? list : [])
              .filter((entry) => entry._id !== item._id)
              .slice(0, 4)
          );
        } catch {
          setRelatedProducts([]);
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load this product."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const seller = product?.seller || {};

  const sellerId =
    typeof seller === "string"
      ? seller
      : seller._id || seller.id;

  const currentUserId = user?._id || user?.id;

  const isOwner =
    currentUserId &&
    sellerId &&
    String(currentUserId) === String(sellerId);

  const productImages = (product?.images || []).map(getImageUrl);
  const currentStatus = normalize(product?.status || "available");
  const isAvailable = currentStatus === "available";
  const listingType = normalize(product?.listingType || "sale");

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  const handlePurchaseRequest = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (isOwner) {
      showMessage("You cannot request your own product.", "error");
      return;
    }

    if (!isAvailable) {
      showMessage("This product is not currently available.", "error");
      return;
    }

    try {
      setRequesting(true);
      setMessage("");

      await api.post("/orders", {
        productId: product._id,
      });

      showMessage(
        "Your purchase request has been submitted successfully."
      );

      await fetchProduct();
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          "Could not submit your purchase request.",
        "error"
      );
    } finally {
      setRequesting(false);
    }
  };

  // Create or open an existing conversation with the seller
  const handleChat = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (isOwner) {
      showMessage("This is your own listing.", "error");
      return;
    }

    if (!sellerId) {
      showMessage("Seller information is unavailable.", "error");
      return;
    }

    try {
      setChatting(true);
      setMessage("");

      const response = await api.post("/chat/conversations", {
        userId: sellerId,
      });

      const conversation = response.data?.conversation;

      if (!conversation?._id) {
        throw new Error("Conversation could not be created.");
      }

      navigate(`/chat?conversationId=${conversation._id}`);
    } catch (err) {
      showMessage(
        err.response?.data?.message ||
          err.message ||
          "Unable to start conversation. Please try again.",
        "error"
      );
    } finally {
      setChatting(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: product?.title || "Jugaad Bazar product",
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        showMessage("Product link copied to clipboard.");
      }
    } catch {
      // Sharing cancelled or unavailable.
    }
  };

  if (loading) {
    return (
      <main className="product-details-page">
        <div className="product-details-state">
          <LoaderCircle className="product-details-spinner" size={36} />
          <p>Loading product details...</p>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-details-page">
        <div className="product-details-state product-details-error">
          <AlertCircle size={38} />
          <h2>Product unavailable</h2>
          <p>{error || "This product could not be found."}</p>
          <button onClick={() => navigate("/marketplace")}>
            Back to marketplace
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="product-details-page">
      <div className="product-details-container">
        <button
          className="product-back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={17} />
          Back
        </button>

        {message && (
          <div className={`product-details-message ${messageType}`}>
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </div>
        )}

        <section className="product-details-layout">
          <div className="product-gallery">
            <div className="product-main-image">
              {productImages.length > 0 ? (
                <img
                  src={productImages[selectedImage] || productImages[0]}
                  alt={product.title}
                />
              ) : (
                <div className="product-image-placeholder">
                  <Package size={55} />
                  <span>No product image</span>
                </div>
              )}

              <button
                className="product-share-button"
                onClick={handleShare}
                aria-label="Share product"
              >
                <Share2 size={18} />
              </button>
            </div>

            {productImages.length > 1 && (
              <div className="product-image-thumbnails">
                {productImages.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    className={
                      selectedImage === index ? "selected" : ""
                    }
                    onClick={() => setSelectedImage(index)}
                  >
                    <img
                      src={image}
                      alt={`${product.title} ${index + 1}`}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-information">
            <div className="product-information-top">
              <span className="product-category-label">
                {product.category}
              </span>

              <span
                className={`product-availability ${
                  isAvailable ? "available" : "unavailable"
                }`}
              >
                {isAvailable ? "Available" : product.status}
              </span>
            </div>

            <h1>{product.title}</h1>

            <div className="product-price-block">
              <strong>{formatPrice(product.price)}</strong>

              {product.originalPrice > product.price && (
                <>
                  <del>{formatPrice(product.originalPrice)}</del>
                  <span>
                    {Math.round(
                      ((product.originalPrice - product.price) /
                        product.originalPrice) *
                        100
                    )}
                    % off
                  </span>
                </>
              )}
            </div>

            <div className="product-quick-info">
              <span>{product.condition}</span>
              <span>
                {listingType === "both"
                  ? "Sale or Exchange"
                  : listingType === "exchange"
                    ? "Exchange"
                    : "For Sale"}
              </span>
              <span>
                <Eye size={14} />
                {product.views || 0} views
              </span>
            </div>

            <div className="product-information-divider" />

            <h3>About this product</h3>
            <p className="product-description">
              {product.description || "No description provided."}
            </p>

            <div className="product-location-info">
              {product.college && (
                <div>
                  <GraduationCap size={19} />
                  <span>{product.college}</span>
                </div>
              )}

              {product.city && (
                <div>
                  <MapPin size={19} />
                  <span>{product.city}</span>
                </div>
              )}
            </div>

            <div className="product-action-buttons">
              {!isOwner && (
                <>
                  <button
                    className="product-buy-button"
                    onClick={handlePurchaseRequest}
                    disabled={!isAvailable || requesting}
                  >
                    {requesting ? (
                      <LoaderCircle
                        size={18}
                        className="product-details-spinner"
                      />
                    ) : (
                      <ShoppingBag size={18} />
                    )}
                    {requesting ? "Submitting..." : "Request to buy"}
                  </button>

                  <button
                    className="product-chat-button"
                    onClick={handleChat}
                    disabled={chatting}
                  >
                    {chatting ? (
                      <LoaderCircle
                        size={18}
                        className="product-details-spinner"
                      />
                    ) : (
                      <MessageCircle size={18} />
                    )}
                    {chatting ? "Opening chat..." : "Chat with seller"}
                  </button>

                  {(listingType === "exchange" ||
                    listingType === "both") && (
                    <button
                      className="product-exchange-button"
                      onClick={() =>
                        navigate(`/exchanges?productId=${product._id}`)
                      }
                    >
                      <Repeat2 size={18} />
                      Explore exchange
                    </button>
                  )}
                </>
              )}

              {isOwner && (
                <button
                  className="product-buy-button"
                  onClick={() =>
                    navigate(`/edit-product/${product._id}`)
                  }
                >
                  Edit your listing
                </button>
              )}
            </div>

            <div className="product-safety-note">
              <ShieldCheck size={20} />
              <div>
                <strong>Campus-first marketplace</strong>
                <p>
                  Verify product details and arrange a safe public
                  campus meetup before completing a transaction.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="product-seller-section">
          <div className="product-seller-avatar">
            {seller.avatar ? (
              <img src={getImageUrl(seller.avatar)} alt={seller.name} />
            ) : (
              <span>
                {(seller.name || "S").charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className="product-seller-details">
            <span>LISTED BY</span>
            <h3>{seller.name || "Student seller"}</h3>
            <p>
              {seller.college || product.college || "College not specified"}
            </p>
          </div>

          {sellerId && (
            <button
              className="product-seller-profile-button"
              onClick={() => navigate(`/user/${sellerId}`)}
            >
              View profile
              <ArrowRight size={16} />
            </button>
          )}
        </section>

        {relatedProducts.length > 0 && (
          <section className="product-related-section">
            <div className="product-related-heading">
              <div>
                <span>MORE TO EXPLORE</span>
                <h2>Similar finds</h2>
              </div>

              <button onClick={() => navigate("/marketplace")}>
                View marketplace
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="product-related-grid">
              {relatedProducts.map((item) => (
                <button
                  className="product-related-card"
                  key={item._id}
                  onClick={() => navigate(`/product/${item._id}`)}
                >
                  <div className="product-related-image">
                    {item.images?.[0] ? (
                      <img
                        src={getImageUrl(item.images[0])}
                        alt={item.title}
                      />
                    ) : (
                      <Package size={30} />
                    )}
                  </div>

                  <div className="product-related-content">
                    <span>{item.category}</span>
                    <h3>{item.title}</h3>
                    <strong>{formatPrice(item.price)}</strong>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export default ProductDetails;
