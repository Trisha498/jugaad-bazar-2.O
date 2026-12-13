
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  UserRound,
  MapPin,
  GraduationCap,
  ShieldCheck,
  Star,
  Package,
  LoaderCircle,
  AlertCircle,
  ArrowLeft,
  MessageCircle,
} from "lucide-react";

import api from "../services/api";
import "./SellerProfile.css";

const getPayload = (data) =>
  data?.user ||
  data?.profile ||
  data?.data?.user ||
  data?.data?.profile ||
  data?.data ||
  data;

const getImageUrl = (image) => {
  if (!image) return "";

  if (typeof image === "string") return image;

  return image.url || image.path || image.secure_url || "";
};

function SellerProfile() {
  const { userId } = useParams();

  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadSeller = async () => {
      try {
        setLoading(true);
        setError("");
        setSeller(null);
        setProducts([]);

        // Correct backend endpoint
        const response = await api.get(
          `/profile/user/${userId}`
        );

        if (!active) return;

        const data = getPayload(response.data);

        if (!data || typeof data !== "object") {
          throw new Error("Invalid seller profile response.");
        }

        setSeller(data);

        const sellerProducts =
          data?.products ||
          data?.listings ||
          data?.myListings ||
          response.data?.products ||
          response.data?.listings ||
          [];

        setProducts(
          Array.isArray(sellerProducts)
            ? sellerProducts
            : []
        );
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load this seller's profile."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (userId) {
      loadSeller();
    } else {
      setError("Seller ID is missing.");
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [userId]);

  const getProductImage = (product) => {
    return getImageUrl(product?.images?.[0]);
  };

  const rating = Number(
    seller?.ratingAverage ||
      seller?.averageRating ||
      0
  );

  const ratingCount = Number(
    seller?.ratingCount ||
      seller?.totalReviews ||
      0
  );

  const isVerified =
    seller?.verificationStatus === "verified" ||
    seller?.isVerified === true;

  // Loading
  if (loading) {
    return (
      <main className="seller-profile-page">
        <div className="seller-loading">
          <LoaderCircle
            className="seller-spin"
            size={32}
          />
          <p>Loading seller profile...</p>
        </div>
      </main>
    );
  }

  // Error
  if (error || !seller) {
    return (
      <main className="seller-profile-page">
        <div className="seller-error-card">
          <AlertCircle size={35} />

          <h2>Seller profile unavailable</h2>

          <p>
            {error || "This seller could not be found."}
          </p>

          <Link
            to="/marketplace"
            className="seller-back-link"
          >
            <ArrowLeft size={16} />
            Back to Marketplace
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="seller-profile-page">
      <div className="seller-profile-container">

        <Link
          to="/marketplace"
          className="seller-back-link"
        >
          <ArrowLeft size={16} />
          Back to Marketplace
        </Link>

        {/* Seller Hero */}
        <section className="seller-hero-card">
          <div className="seller-cover" />

          <div className="seller-main-info">
            <div className="seller-avatar">
              {seller.avatar ? (
                <img
                  src={getImageUrl(seller.avatar)}
                  alt={seller.name || "Seller"}
                />
              ) : (
                <UserRound size={48} />
              )}
            </div>

            <div className="seller-identity">
              <div className="seller-name-row">
                <h1>
                  {seller.name || "Student Seller"}
                </h1>

                {isVerified && (
                  <span className="seller-verified-badge">
                    <ShieldCheck size={14} />
                    Verified Student
                  </span>
                )}
              </div>

              <p className="seller-email">
                {seller.email || "Jugaad Bazar Member"}
              </p>

              <div className="seller-rating">
                <Star size={16} fill="currentColor" />

                <strong>
                  {rating > 0 ? rating.toFixed(1) : "New"}
                </strong>

                <span>
                  {ratingCount > 0
                    ? `(${ratingCount} reviews)`
                    : "No reviews yet"}
                </span>
              </div>
            </div>

            <Link
              to={`/chat?userId=${seller._id || seller.id || userId}`}
              className="seller-message-button"
            >
              <MessageCircle size={17} />
              Message Seller
            </Link>
          </div>

          {/* Seller Details */}
          <div className="seller-details-grid">
            <div>
              <GraduationCap size={19} />
              <section>
                <span>College</span>
                <strong>
                  {seller.college || "Not specified"}
                </strong>
              </section>
            </div>

            <div>
              <MapPin size={19} />
              <section>
                <span>Location</span>
                <strong>
                  {seller.city || "Not specified"}
                </strong>
              </section>
            </div>

            <div>
              <Package size={19} />
              <section>
                <span>Listed products</span>
                <strong>{products.length}</strong>
              </section>
            </div>

            <div>
              <ShieldCheck size={19} />
              <section>
                <span>Student status</span>
                <strong>
                  {isVerified ? "Verified" : "Not verified"}
                </strong>
              </section>
            </div>
          </div>
        </section>

        {/* About Seller */}
        <section className="seller-about-card">
          <h2>About Seller</h2>

          <p>
            {seller.bio ||
              "This student hasn't added a description yet."}
          </p>

          {seller.course && (
            <div className="seller-course">
              <GraduationCap size={16} />
              {seller.course}
            </div>
          )}
        </section>

        {/* Seller Listings */}
        <section className="seller-products-section">
          <div className="seller-products-heading">
            <div>
              <span className="seller-section-eyebrow">
                CAMPUS MARKETPLACE
              </span>

              <h2>Seller's Listings</h2>

              <p>
                Explore products listed by this student.
              </p>
            </div>

            <span className="seller-product-count">
              {products.length} products
            </span>
          </div>

          {products.length === 0 ? (
            <div className="seller-empty-products">
              <Package size={38} />

              <h3>No active listings</h3>

              <p>
                This seller has no products available right now.
              </p>
            </div>
          ) : (
            <div className="seller-products-grid">
              {products.map((product) => (
                <Link
                  to={`/product/${product._id}`}
                  className="seller-product-card"
                  key={product._id}
                >
                  <div className="seller-product-image">
                    {getProductImage(product) ? (
                      <img
                        src={getProductImage(product)}
                        alt={product.title}
                      />
                    ) : (
                      <Package size={35} />
                    )}

                    <span>
                      {product.condition || "Used"}
                    </span>
                  </div>

                  <div className="seller-product-info">
                    <small>
                      {typeof product.category === "object"
                        ? product.category?.name || "Other"
                        : product.category || "Other"}
                    </small>

                    <h3>{product.title}</h3>

                    <strong>
                      ₹
                      {Number(
                        product.price || 0
                      ).toLocaleString("en-IN")}
                    </strong>

                    <span className="seller-view-product">
                      View product →
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default SellerProfile;
