
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  Search,
  Sparkles,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";
import ProductCard from "../components/ProductCard";
import "./Wishlist.css";

function Wishlist() {
  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [clearing, setClearing] = useState(false);

  const loadWishlist = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/wishlist");
      const products = response.data?.products || [];

      setWishlist(products);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your wishlist. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const removeFromWishlist = async (productId) => {
    try {
      setRemovingId(productId);
      await api.delete(`/wishlist/${productId}`);

      setWishlist((current) =>
        current.filter((product) => product._id !== productId)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not remove this product. Please try again."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const clearWishlist = async () => {
    if (!window.confirm("Are you sure you want to clear your wishlist?")) {
      return;
    }

    try {
      setClearing(true);

      await Promise.all(
        wishlist.map((product) =>
          api.delete(`/wishlist/${product._id}`)
        )
      );

      setWishlist([]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not clear your wishlist. Please try again."
      );
      await loadWishlist();
    } finally {
      setClearing(false);
    }
  };

  const filteredWishlist = wishlist.filter((product) =>
    (product.title || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="wishlist-page">
      <section className="wishlist-hero">
        <div className="wishlist-hero-content">
          <div className="wishlist-eyebrow">
            <Sparkles size={15} />
            YOUR PERSONAL COLLECTION
          </div>

          <h1>
            Things you <span>love.</span>
          </h1>

          <p>
            Keep your favourite campus finds in one place.
            Your next great jugaad might be right here.
          </p>

          <div className="wishlist-hero-stats">
            <div>
              <strong>{wishlist.length}</strong>
              <span>Saved items</span>
            </div>

            <div className="wishlist-hero-divider" />

            <div>
              <strong>100%</strong>
              <span>Your choices</span>
            </div>
          </div>
        </div>

        <div className="wishlist-hero-art">
          <div className="wishlist-heart-circle">
            <Heart size={76} strokeWidth={1.4} />
          </div>
          <span className="wishlist-floating-star star-one">✦</span>
          <span className="wishlist-floating-star star-two">✧</span>
          <span className="wishlist-floating-star star-three">✦</span>
        </div>
      </section>

      <section className="wishlist-content">
        <div className="wishlist-heading-row">
          <div>
            <span className="wishlist-section-label">SAVED FOR LATER</span>
            <h2>My wishlist</h2>
            <p>Your favourite finds, all together.</p>
          </div>

          {wishlist.length > 0 && (
            <button
              className="wishlist-clear-button"
              onClick={clearWishlist}
              type="button"
              disabled={clearing}
            >
              <Trash2 size={16} />
              {clearing ? "Clearing..." : "Clear all"}
            </button>
          )}
        </div>

        {error && (
          <div className="wishlist-error">
            <AlertCircle size={18} />
            <span>{error}</span>
            <button type="button" onClick={loadWishlist}>
              Retry
            </button>
          </div>
        )}

        {wishlist.length > 0 && (
          <div className="wishlist-toolbar">
            <div className="wishlist-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search your saved items..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>

            <span className="wishlist-count">
              {filteredWishlist.length} items found
            </span>
          </div>
        )}

        {loading ? (
          <div className="wishlist-empty">
            <LoaderCircle size={36} className="wishlist-loader" />
            <h3>Loading your wishlist...</h3>
          </div>
        ) : filteredWishlist.length > 0 ? (
          <div className="wishlist-grid">
            {filteredWishlist.map((product) => (
              <div className="wishlist-product-wrapper" key={product._id}>
                <ProductCard product={product} />

                <button
                  className="wishlist-remove-button"
                  type="button"
                  onClick={() => removeFromWishlist(product._id)}
                  disabled={removingId === product._id}
                  aria-label={`Remove ${product.title} from wishlist`}
                  title="Remove from wishlist"
                >
                  {removingId === product._id ? (
                    <LoaderCircle size={16} />
                  ) : (
                    <Trash2 size={16} />
                  )}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="wishlist-empty">
            <div className="wishlist-empty-icon">
              {wishlist.length === 0 ? (
                <Heart size={38} />
              ) : (
                <Search size={38} />
              )}
            </div>

            <h3>
              {wishlist.length === 0
                ? "Your wishlist is feeling lonely!"
                : "No matching items found"}
            </h3>

            <p>
              {wishlist.length === 0
                ? "Explore the marketplace and save things you love. They will be waiting for you here."
                : "Try another search term to find your saved product."}
            </p>

            {wishlist.length === 0 ? (
              <Link to="/marketplace" className="wishlist-explore-button">
                <ShoppingBag size={17} />
                Explore marketplace
                <ArrowRight size={16} />
              </Link>
            ) : (
              <button
                className="wishlist-reset-search"
                onClick={() => setSearch("")}
                type="button"
              >
                Clear search
              </button>
            )}
          </div>
        )}
      </section>

      <section className="wishlist-bottom-cta">
        <div>
          <span>THE CAMPUS MARKETPLACE</span>
          <h2>Still looking for something?</h2>
          <p>Discover more pre-loved gems from students around you.</p>
        </div>

        <Link to="/marketplace" className="wishlist-cta-button">
          Explore more <ArrowRight size={17} />
        </Link>
      </section>
    </div>
  );
}

export default Wishlist;
