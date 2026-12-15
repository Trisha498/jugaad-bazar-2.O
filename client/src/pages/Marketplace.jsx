
import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  X,
  Heart,
  MapPin,
  Package,
  LoaderCircle,
  RefreshCw,
  ArrowUpDown,
  ShoppingBag,
  Repeat2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./Marketplace.css";

const CONDITIONS = ["All Conditions", "New", "Like New", "Good", "Fair"];

const LISTING_TYPES = [
  { label: "All Listings", value: "" },
  { label: "For Sale", value: "sale" },
  { label: "For Exchange", value: "exchange" },
  { label: "Sale or Exchange", value: "both" },
];

const SORT_OPTIONS = [
  { label: "Newest First", value: "newest" },
  { label: "Oldest First", value: "oldest" },
  { label: "Price: Low to High", value: "price-low" },
  { label: "Price: High to Low", value: "price-high" },
  { label: "Most Popular", value: "popular" },
];

const API_ORIGIN = (
  api.defaults.baseURL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";

  const path =
    typeof image === "string"
      ? image
      : image.url || image.path;

  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
};

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

const getCategoryName = (category) => {
  if (!category) return "Other";

  if (typeof category === "object") {
    return category.name || "Other";
  }

  return category;
};

const Marketplace = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [wishlistIds, setWishlistIds] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [searchInput, setSearchInput] = useState(
    searchParams.get("search") || ""
  );

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    condition: "",
    listingType: "",
    minPrice: "",
    maxPrice: "",
    college: "",
    city: "",
    sort: "newest",
    page: 1,
  });

  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

  // LOAD CATEGORIES
  const loadCategories = useCallback(async () => {
    try {
      setCategoriesLoading(true);
      setCategoryError("");

      const response = await api.get("/categories");
      const data = response.data || {};

      const categoryList =
        data.categories ||
        data.data?.categories ||
        data.data ||
        [];

      if (!Array.isArray(categoryList)) {
        setCategories([]);
        return;
      }

      setCategories(
        categoryList.filter(
          (category) =>
            category &&
            category.isActive !== false &&
            category.name
        )
      );
    } catch (err) {
      setCategoryError(
        err.response?.data?.message ||
          "Unable to load categories."
      );
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // SYNC URL PARAMETERS
  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    const urlCategory = searchParams.get("category") || "";

    setSearchInput(urlSearch);

    setFilters((previous) => ({
      ...previous,
      search: urlSearch,
      category: urlCategory,
      page: 1,
    }));
  }, [searchParams]);

  // LOAD PRODUCTS
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: filters.page,
        limit: 12,
        sort: filters.sort,
      };

      if (filters.search.trim()) {
        params.search = filters.search.trim();
      }

      if (filters.category) {
        params.category = filters.category;
      }

      if (filters.condition) {
        params.condition = filters.condition;
      }

      if (filters.listingType) {
        params.listingType = filters.listingType;
      }

      if (filters.minPrice !== "") {
        params.minPrice = filters.minPrice;
      }

      if (filters.maxPrice !== "") {
        params.maxPrice = filters.maxPrice;
      }

      if (filters.college.trim()) {
        params.college = filters.college.trim();
      }

      if (filters.city.trim()) {
        params.city = filters.city.trim();
      }

      const response = await api.get("/products", { params });
      const data = response.data || {};

      const productList =
        data.products ||
        data.data?.products ||
        (Array.isArray(data.data) ? data.data : []);

      setProducts(productList);

      const pageData =
        data.pagination ||
        data.data?.pagination ||
        {};

      setPagination({
        page: Number(pageData.page || filters.page),
        pages: Number(
          pageData.totalPages || pageData.pages || 1
        ),
        total: Number(
          pageData.total ?? data.total ?? productList.length
        ),
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load products. Please try again."
      );

      setProducts([]);
      setPagination({ page: 1, pages: 1, total: 0 });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // LOAD USER WISHLIST
  useEffect(() => {
    if (!user) {
      setWishlistIds([]);
      return;
    }

    let cancelled = false;

    const loadWishlist = async () => {
      try {
        const response = await api.get("/wishlist");
        const data = response.data || {};

        const items =
          data.wishlist?.products ||
          data.wishlist ||
          data.products ||
          data.data?.products ||
          [];

        if (!cancelled && Array.isArray(items)) {
          setWishlistIds(
            items.map((item) =>
              String(item._id || item.product?._id || item)
            )
          );
        }
      } catch (err) {
        console.error(
          "LOAD WISHLIST ERROR:",
          err.response?.data || err
        );

        if (!cancelled) setWishlistIds([]);
      }
    };

    loadWishlist();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // SMART PICKS
  const smartPicks = useMemo(() => {
    if (!products.length) return [];

    if (filters.category) {
      return products.slice(0, 3);
    }

    const categoryCounts = {};

    products.forEach((product) => {
      const categoryName = getCategoryName(product.category);

      categoryCounts[categoryName] =
        (categoryCounts[categoryName] || 0) + 1;
    });

    const topCategory = Object.entries(categoryCounts).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0];

    if (!topCategory) return products.slice(0, 3);

    return products
      .filter(
        (product) =>
          getCategoryName(product.category) === topCategory
      )
      .slice(0, 3);
  }, [products, filters.category]);

  // UPDATE FILTER
  const updateFilter = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
      page: 1,
    }));
  };

  // SEARCH
  const handleSearch = (event) => {
    event.preventDefault();

    const params = new URLSearchParams(searchParams);
    const value = searchInput.trim();

    if (value) {
      params.set("search", value);
    } else {
      params.delete("search");
    }

    if (filters.category) {
      params.set("category", filters.category);
    } else {
      params.delete("category");
    }

    setFilters((previous) => ({
      ...previous,
      search: value,
      page: 1,
    }));

    setSearchParams(params);
  };

  // CATEGORY SELECTION
  const selectCategory = (category) => {
    const params = new URLSearchParams(searchParams);

    if (category) {
      params.set("category", category);
    } else {
      params.delete("category");
    }

    setFilters((previous) => ({
      ...previous,
      category,
      page: 1,
    }));

    setSearchParams(params);
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearchInput("");

    setFilters({
      search: "",
      category: "",
      condition: "",
      listingType: "",
      minPrice: "",
      maxPrice: "",
      college: "",
      city: "",
      sort: "newest",
      page: 1,
    });

    setSearchParams({});
  };

  // WISHLIST
  const toggleWishlist = async (productId) => {
    if (!user) {
      window.location.href = "/login";
      return;
    }

    const id = String(productId);
    const isSaved = wishlistIds.includes(id);

    try {
      let response;

      if (isSaved) {
        response = await api.delete(`/wishlist/${id}`);
      } else {
        response = await api.post("/wishlist", {
          productId: id,
        });
      }

      console.log("WISHLIST API SUCCESS:", response.data);

      if (isSaved) {
        setWishlistIds((previous) =>
          previous.filter((item) => item !== id)
        );
      } else {
        setWishlistIds((previous) =>
          previous.includes(id) ? previous : [...previous, id]
        );
      }

      setError("");
    } catch (err) {
      console.error(
        "WISHLIST API FAILED:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
          "Unable to update wishlist. Please try again."
      );
    }
  };

  // PAGINATION
  const goToPage = (page) => {
    if (page < 1 || page > pagination.pages) return;

    setFilters((previous) => ({
      ...previous,
      page,
    }));

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeFilterCount = [
    filters.search,
    filters.category,
    filters.condition,
    filters.listingType,
    filters.minPrice,
    filters.maxPrice,
    filters.college,
    filters.city,
  ].filter(Boolean).length;

  return (
    <main className="marketplace-page">
      {/* HERO */}
      <section className="marketplace-hero">
        <div className="marketplace-hero-content">
          <span className="marketplace-eyebrow">
            THE STUDENT MARKETPLACE
          </span>

          <h1>
            Find your next
            <span> campus essential.</span>
          </h1>

          <p>
            Buy, sell and exchange pre-loved finds with
            students in your community.
          </p>

          <form
            className="marketplace-search"
            onSubmit={handleSearch}
          >
            <Search size={20} />

            <input
              type="search"
              placeholder="Search books, notes, gadgets..."
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
            />

            <button type="submit">
              <Search size={16} />
              Search
            </button>
          </form>

          <div className="marketplace-hero-tags">
            <span>Pre-loved books</span>
            <span>Student deals</span>
            <span>Smart exchanges</span>
          </div>
        </div>

        <div className="marketplace-hero-art">
          <div className="marketplace-art-circle">
            <ShoppingBag size={62} />
          </div>

          <div className="marketplace-art-card art-card-one">
            <Package size={20} />
            <span>Find a deal</span>
          </div>

          <div className="marketplace-art-card art-card-two">
            <Repeat2 size={20} />
            <span>Swap smarter</span>
          </div>
        </div>
      </section>

      {/* MARKETPLACE CONTENT */}
      <section className="marketplace-content">
        <div className="marketplace-heading-row">
          <div>
            <span className="marketplace-section-eyebrow">
              EXPLORE THE COMMUNITY
            </span>

            <h2>Discover products</h2>

            <p>
              {pagination.total} products available in the marketplace
            </p>
          </div>

          <button
            className="marketplace-filter-toggle"
            onClick={() => setFiltersOpen(!filtersOpen)}
            type="button"
          >
            {filtersOpen ? (
              <X size={17} />
            ) : (
              <SlidersHorizontal size={17} />
            )}
            Filters

            {activeFilterCount > 0 && (
              <span>{activeFilterCount}</span>
            )}
          </button>
        </div>

        {/* TOOLBAR */}
        <div className="marketplace-toolbar">
          <div className="marketplace-category-chips">
            <button
              type="button"
              className={!filters.category ? "active" : ""}
              onClick={() => selectCategory("")}
            >
              All Categories
            </button>

            {categoriesLoading ? (
              <span>Loading categories...</span>
            ) : (
              categories.map((category) => (
                <button
                  type="button"
                  key={category._id || category.slug || category.name}
                  className={
                    filters.category === category.name ||
                    filters.category === category.slug
                      ? "active"
                      : ""
                  }
                  onClick={() => selectCategory(category.name)}
                >
                  {category.name}
                </button>
              ))
            )}
          </div>

          <label className="marketplace-sort">
            <ArrowUpDown size={15} />

            <select
              value={filters.sort}
              onChange={(event) =>
                updateFilter("sort", event.target.value)
              }
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* CATEGORY ERROR */}
        {categoryError && (
          <div className="marketplace-error">
            <AlertCircle size={17} />
            <span>{categoryError}</span>

            <button type="button" onClick={loadCategories}>
              Retry
            </button>
          </div>
        )}

        {/* FILTER PANEL */}
        {filtersOpen && (
          <div className="marketplace-filter-panel">
            <div className="marketplace-filter-field">
              <label>Condition</label>

              <select
                value={filters.condition}
                onChange={(event) =>
                  updateFilter("condition", event.target.value)
                }
              >
                {CONDITIONS.map((condition) => (
                  <option
                    key={condition}
                    value={
                      condition === "All Conditions" ? "" : condition
                    }
                  >
                    {condition}
                  </option>
                ))}
              </select>
            </div>

            <div className="marketplace-filter-field">
              <label>Listing Type</label>

              <select
                value={filters.listingType}
                onChange={(event) =>
                  updateFilter("listingType", event.target.value)
                }
              >
                {LISTING_TYPES.map((type) => (
                  <option key={type.label} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="marketplace-filter-field">
              <label>Minimum Price (₹)</label>

              <input
                type="number"
                min="0"
                placeholder="Min price"
                value={filters.minPrice}
                onChange={(event) =>
                  updateFilter("minPrice", event.target.value)
                }
              />
            </div>

            <div className="marketplace-filter-field">
              <label>Maximum Price (₹)</label>

              <input
                type="number"
                min="0"
                placeholder="Max price"
                value={filters.maxPrice}
                onChange={(event) =>
                  updateFilter("maxPrice", event.target.value)
                }
              />
            </div>

            <div className="marketplace-filter-field">
              <label>College</label>

              <input
                type="text"
                placeholder="Search college"
                value={filters.college}
                onChange={(event) =>
                  updateFilter("college", event.target.value)
                }
              />
            </div>

            <div className="marketplace-filter-field">
              <label>City</label>

              <input
                type="text"
                placeholder="Search city"
                value={filters.city}
                onChange={(event) =>
                  updateFilter("city", event.target.value)
                }
              />
            </div>

            <button
              type="button"
              className="marketplace-clear-button"
              onClick={clearFilters}
            >
              <RefreshCw size={14} />
              Clear filters
            </button>
          </div>
        )}

        {/* PRODUCT ERROR */}
        {error && (
          <div className="marketplace-error">
            <AlertCircle size={17} />
            <span>{error}</span>

            <button type="button" onClick={loadProducts}>
              Retry
            </button>
          </div>
        )}

        {/* SMART PICKS — PREMIUM DISCOVERY */}
        {!loading && smartPicks.length > 0 && (
          <section className="smart-picks-section">
            <div className="smart-picks-banner">
              <div className="smart-picks-banner-content">
                <div className="smart-picks-kicker">
                  <Sparkles size={14} />
                  <span>THE CAMPUS EDIT</span>
                </div>

                <h2>
                  Good finds.
                  <br />
                  <span>Better deals.</span>
                </h2>

                <p>
                  Discover student favourites and little finds
                  worth adding to your campus life.
                </p>

                <div className="smart-picks-banner-bottom">
                  <span className="smart-picks-live-dot" />
                  <span>Curated marketplace discoveries</span>
                </div>
              </div>

              <div className="smart-picks-banner-art">
                <div className="smart-picks-orbit orbit-one" />
                <div className="smart-picks-orbit orbit-two" />

                <div className="smart-picks-art-circle">
                  <ShoppingBag size={66} strokeWidth={1.3} />
                  <Sparkles
                    className="smart-picks-art-sparkle"
                    size={25}
                  />
                </div>

                <span className="smart-picks-floating-tag">
                  <Sparkles size={13} />
                  Good stuff only
                </span>
              </div>

              <div className="smart-picks-banner-number">
                01 / DISCOVER
              </div>
            </div>

            <div className="smart-picks-content">
              <div className="smart-picks-heading">
                <div>
                  <span className="smart-picks-eyebrow">
                    SELECTED FOR YOU
                  </span>

                  <h3>
                    Worth a look<span>.</span>
                  </h3>

                  <p>
                    Interesting finds from your student marketplace.
                  </p>
                </div>

                <div className="smart-picks-count">
                  <Sparkles size={15} />
                  <span>{smartPicks.length} picks</span>
                </div>
              </div>

              <div className="smart-picks-grid">
                {smartPicks.map((product, index) => {
                  const image = product.images?.[0];

                  return (
                    <Link
                      to={`/product/${product._id}`}
                      className="smart-pick-card"
                      key={product._id}
                    >
                      <div className="smart-pick-image">
                        {image ? (
                          <img
                            src={getImageUrl(image)}
                            alt={product.title}
                            loading="lazy"
                          />
                        ) : (
                          <div className="smart-pick-placeholder">
                            <Package size={38} />
                            <span>Campus find</span>
                          </div>
                        )}

                        <span className="smart-pick-index">
                          0{index + 1}
                        </span>

                        <span className="smart-pick-view">
                          <ArrowUpRight size={19} />
                        </span>
                      </div>

                      <div className="smart-pick-info">
                        <div className="smart-pick-category-row">
                          <span>
                            {getCategoryName(product.category)}
                          </span>

                          <Sparkles size={13} />
                        </div>

                        <h4>{product.title}</h4>

                        <div className="smart-pick-bottom">
                          <div>
                            <small>AVAILABLE AT</small>

                            <strong>
                              {formatPrice(product.price)}
                            </strong>
                          </div>

                          <span className="smart-pick-shop">
                            Explore <ArrowUpRight size={15} />
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* LOADING / EMPTY / PRODUCTS */}
        {loading ? (
          <div className="marketplace-loading">
            <LoaderCircle
              size={34}
              className="marketplace-spin"
            />

            <p>Finding the best student deals...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="marketplace-empty">
            <div>
              <Search size={32} />
            </div>

            <h3>No products found</h3>

            <p>
              Try changing your search or removing some filters.
            </p>

            <button type="button" onClick={clearFilters}>
              Clear all filters
            </button>
          </div>
        ) : (
          <>
            {/* PRODUCT GRID */}
            <div className="marketplace-product-grid">
              {products.map((product) => {
                const image = product.images?.[0];

                const isWishlisted = wishlistIds.includes(
                  String(product._id)
                );

                const sellerName =
                  product.seller?.name || "Student Seller";

                return (
                  <article
                    className="marketplace-product-card"
                    key={product._id}
                  >
                    <div className="marketplace-product-image">
                      <Link to={`/product/${product._id}`}>
                        {image ? (
                          <img
                            src={getImageUrl(image)}
                            alt={product.title}
                            loading="lazy"
                          />
                        ) : (
                          <div className="marketplace-no-image">
                            <Package size={42} />
                            <span>Product image</span>
                          </div>
                        )}
                      </Link>

                      <button
                        type="button"
                        className={`marketplace-wishlist-button ${
                          isWishlisted ? "saved" : ""
                        }`}
                        onClick={() =>
                          toggleWishlist(product._id)
                        }
                        aria-label={
                          isWishlisted
                            ? "Remove from wishlist"
                            : "Add to wishlist"
                        }
                      >
                        <Heart
                          size={18}
                          fill={
                            isWishlisted
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                      <span className="marketplace-condition-badge">
                        {product.condition || "Used"}
                      </span>
                    </div>

                    <div className="marketplace-product-info">
                      <span className="marketplace-product-category">
                        {getCategoryName(product.category)}
                      </span>

                      <Link
                        to={`/product/${product._id}`}
                        className="marketplace-product-title"
                      >
                        {product.title}
                      </Link>

                      <div className="marketplace-product-price-row">
                        <strong>
                          {formatPrice(product.price)}
                        </strong>

                        {Number(product.originalPrice) >
                          Number(product.price) && (
                          <del>
                            {formatPrice(product.originalPrice)}
                          </del>
                        )}
                      </div>

                      <div className="marketplace-product-meta">
                        <span>
                          <MapPin size={13} />
                          {product.college ||
                            product.city ||
                            "Student community"}
                        </span>
                      </div>

                      <div className="marketplace-card-footer">
                        <span className="marketplace-seller-name">
                          {sellerName}
                        </span>

                        <span className="marketplace-listing-type">
                          {["Exchange", "exchange"].includes(
                            product.listingType
                          ) ? (
                            <>
                              <Repeat2 size={12} />
                              Exchange
                            </>
                          ) : ["Both", "both"].includes(
                              product.listingType
                            ) ? (
                            <>
                              <Repeat2 size={12} />
                              Sale / Swap
                            </>
                          ) : (
                            <>
                              <ShoppingBag size={12} />
                              For Sale
                            </>
                          )}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* PAGINATION */}
            {pagination.pages > 1 && (
              <div className="marketplace-pagination">
                <button
                  type="button"
                  onClick={() =>
                    goToPage(pagination.page - 1)
                  }
                  disabled={pagination.page <= 1}
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span>
                  Page <strong>{pagination.page}</strong> of{" "}
                  <strong>{pagination.pages}</strong>
                </span>

                <button
                  type="button"
                  onClick={() =>
                    goToPage(pagination.page + 1)
                  }
                  disabled={
                    pagination.page >= pagination.pages
                  }
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
};

export default Marketplace;
