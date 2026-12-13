
import { useCallback, useEffect, useState } from "react";
import {
  Package,
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  RefreshCw,
  ShoppingBag,
  Repeat2,
  AlertCircle,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./MyListings.css";

const getImageUrl = (image) => {
  if (!image) return "";

  if (image.startsWith("http")) return image;

  const baseURL = api.defaults.baseURL.replace(/\/api\/?$/, "");
  return `${baseURL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const getStatus = (status = "") => {
  const normalized = status.toLowerCase();

  if (normalized === "available") return "Available";
  if (normalized === "reserved") return "Reserved";
  if (normalized === "sold") return "Sold";
  if (normalized === "removed") return "Removed";

  return status;
};

function MyListings() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [deletingId, setDeletingId] = useState("");

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/products/my-listings");

      const data = response.data || {};
      const listings =
        data.products ||
        data.data?.products ||
        [];

      setProducts(Array.isArray(listings) ? listings : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your listings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${product.title}" from the marketplace?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);

      await api.delete(`/products/${product._id}`);

      setProducts((previous) =>
        previous.filter((item) => item._id !== product._id)
      );
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Unable to remove this listing."
      );
    } finally {
      setDeletingId("");
    }
  };

  const filteredProducts = products.filter((product) => {
    const normalizedStatus = getStatus(product.status);

    const matchesFilter =
      activeFilter === "All" ||
      normalizedStatus === activeFilter;

    const matchesSearch =
      !search.trim() ||
      product.title?.toLowerCase().includes(search.toLowerCase()) ||
      product.category?.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const counts = {
    All: products.length,
    Available: products.filter(
      (item) => getStatus(item.status) === "Available"
    ).length,
    Reserved: products.filter(
      (item) => getStatus(item.status) === "Reserved"
    ).length,
    Sold: products.filter(
      (item) => getStatus(item.status) === "Sold"
    ).length,
  };

  const canEdit = (product) =>
    ["available"].includes(product.status?.toLowerCase());

  const canDelete = (product) =>
    !["removed", "reserved"].includes(
      product.status?.toLowerCase()
    );

  return (
    <main className="my-listings-page">
      <div className="my-listings-container">

        <section className="my-listings-heading">
          <div>
            <span className="my-listings-eyebrow">
              <Package size={15} />
              SELLER STUDIO
            </span>

            <h1>
              My <span>Listings</span>
            </h1>

            <p>
              Manage your products, track their status and
              keep your campus marketplace updated.
            </p>
          </div>

          <button
            className="my-listings-create-btn"
            onClick={() => navigate("/sell")}
          >
            <Plus size={18} />
            Create listing
          </button>
        </section>

        <section className="my-listings-stats">
          <div className="my-listings-stat">
            <span>Total listings</span>
            <strong>{products.length}</strong>
            <Package size={21} />
          </div>

          <div className="my-listings-stat">
            <span>Available</span>
            <strong>{counts.Available}</strong>
            <ShoppingBag size={21} />
          </div>

          <div className="my-listings-stat">
            <span>Reserved</span>
            <strong>{counts.Reserved}</strong>
            <RefreshCw size={21} />
          </div>

          <div className="my-listings-stat">
            <span>Sold</span>
            <strong>{counts.Sold}</strong>
            <Eye size={21} />
          </div>
        </section>

        <section className="my-listings-toolbar">
          <div className="my-listings-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search your listings..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <button
            className="my-listings-refresh"
            onClick={fetchListings}
            disabled={loading}
            aria-label="Refresh listings"
          >
            <RefreshCw size={17} />
          </button>
        </section>

        <div className="my-listings-filters">
          {["All", "Available", "Reserved", "Sold"].map((filter) => (
            <button
              key={filter}
              className={
                activeFilter === filter ? "active" : ""
              }
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
              <span>{counts[filter]}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="my-listings-state">
            <LoaderCircle className="my-listings-spinner" size={34} />
            <h3>Loading your listings...</h3>
            <p>Getting your marketplace products ready.</p>
          </div>
        ) : error ? (
          <div className="my-listings-state my-listings-error">
            <AlertCircle size={35} />
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button onClick={fetchListings}>
              Try again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="my-listings-empty">
            <div className="my-listings-empty-icon">
              <Package size={36} />
            </div>

            <h3>
              {products.length === 0
                ? "Your seller journey starts here!"
                : "No matching listings found"}
            </h3>

            <p>
              {products.length === 0
                ? "List your unused college essentials and give them a second life."
                : "Try changing your search or selected filter."}
            </p>

            {products.length === 0 && (
              <button
                onClick={() => navigate("/sell")}
                className="my-listings-create-btn"
              >
                <Plus size={17} />
                Create your first listing
              </button>
            )}
          </div>
        ) : (
          <section className="my-listings-grid">
            {filteredProducts.map((product) => {
              const status = getStatus(product.status);
              const image = getImageUrl(product.images?.[0]);

              return (
                <article
                  className="my-listing-card"
                  key={product._id}
                >
                  <div className="my-listing-image">
                    {image ? (
                      <img
                        src={image}
                        alt={product.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="my-listing-no-image">
                        <Package size={35} />
                      </div>
                    )}

                    <span
                      className={`my-listing-status ${status.toLowerCase()}`}
                    >
                      {status}
                    </span>
                  </div>

                  <div className="my-listing-content">
                    <span className="my-listing-category">
                      {product.category}
                    </span>

                    <h3>{product.title}</h3>

                    <strong className="my-listing-price">
                      {formatPrice(product.price)}
                    </strong>

                    <div className="my-listing-meta">
                      <span>{product.condition}</span>
                      <span>
                        {product.listingType?.toLowerCase() === "exchange"
                          ? "Exchange"
                          : product.listingType?.toLowerCase() === "both"
                            ? "Sale / Exchange"
                            : "For Sale"}
                      </span>
                    </div>

                    <div className="my-listing-views">
                      <Eye size={15} />
                      {product.views || 0} views
                      <span>
                        {product.images?.length || 0} photos
                      </span>
                    </div>

                    <div className="my-listing-actions">
                      <button
                        className="my-listing-view-btn"
                        onClick={() =>
                          navigate(`/product/${product._id}`)
                        }
                      >
                        View
                        <ArrowRight size={15} />
                      </button>

                      {canEdit(product) && (
                        <button
                          className="my-listing-edit-btn"
                          onClick={() =>
                            navigate(`/edit-product/${product._id}`)
                          }
                          aria-label="Edit product"
                        >
                          <Edit3 size={17} />
                        </button>
                      )}

                      {canDelete(product) && (
                        <button
                          className="my-listing-delete-btn"
                          onClick={() => handleDelete(product)}
                          disabled={deletingId === product._id}
                          aria-label="Remove product"
                        >
                          {deletingId === product._id ? (
                            <LoaderCircle
                              size={17}
                              className="my-listings-spinner"
                            />
                          ) : (
                            <Trash2 size={17} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

      </div>
    </main>
  );
}

export default MyListings;
