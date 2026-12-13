
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  ImagePlus,
  Info,
  IndianRupee,
  Package,
  Tag,
  X,
  LoaderCircle,
  Repeat2,
  ShoppingBag,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../services/api";
import Button from "../components/Button";
import "./Sell.css";

const initialForm = {
  title: "",
  category: "",
  description: "",
  condition: "",
  price: "",
  originalPrice: "",
  college: "",
  city: "",
  listingType: "Sale",
};

const CONDITIONS = ["New", "Like New", "Good", "Fair"];

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function Sell() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [errors, setErrors] = useState({});
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);
  const [createdProduct, setCreatedProduct] = useState(null);

  // Load the currently active categories from the backend.
  useEffect(() => {
    let cancelled = false;

    const loadCategories = async () => {
      try {
        setLoadingCategories(true);
        setCategoriesError("");

        const response = await api.get("/categories");
        const data = response.data || {};

        const categoryList =
          data.categories ||
          data.data?.categories ||
          data.data ||
          [];

        if (!Array.isArray(categoryList)) {
          throw new Error("Invalid category response from server.");
        }

        if (!cancelled) {
          setCategories(
            categoryList.filter(
              (category) =>
                category &&
                category.name &&
                category.isActive !== false
            )
          );
        }
      } catch (error) {
        if (!cancelled) {
          setCategoriesError(
            error.response?.data?.message ||
              error.message ||
              "Unable to load product categories."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingCategories(false);
        }
      }
    };

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  // Revoke temporary image preview URLs when images change or page unmounts.
  useEffect(() => {
    return () => {
      selectedImages.forEach((item) => {
        URL.revokeObjectURL(item.preview);
      });
    };
  }, [selectedImages]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setSubmitError("");
  };

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files || []);

    if (!files.length) return;

    const newErrors = [];
    const validFiles = [];

    for (const file of files) {
      if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
        newErrors.push(`${file.name}: Only JPG, PNG and WEBP images are allowed.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        newErrors.push(`${file.name}: Image must be smaller than 5 MB.`);
        continue;
      }

      validFiles.push(file);
    }

    const remainingSlots = MAX_IMAGES - selectedImages.length;
    const filesToAdd = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      newErrors.push(`You can upload a maximum of ${MAX_IMAGES} images.`);
    }

    const newImages = filesToAdd.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
    }));

    setSelectedImages((previous) => [...previous, ...newImages]);

    setErrors((previous) => ({
      ...previous,
      images: newErrors.join(" "),
    }));

    setSubmitError("");

    // Allow selecting the same file again after removing it.
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const removeImage = (imageId) => {
    setSelectedImages((previous) => {
      const imageToRemove = previous.find(
        (image) => image.id === imageId
      );

      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }

      return previous.filter((image) => image.id !== imageId);
    });

    setErrors((previous) => ({
      ...previous,
      images: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Product title is required.";
    } else if (formData.title.trim().length < 3) {
      newErrors.title = "Title must contain at least 3 characters.";
    } else if (formData.title.trim().length > 120) {
      newErrors.title = "Title cannot exceed 120 characters.";
    }

    if (!formData.category) {
      newErrors.category = "Please select a category.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Please describe your product.";
    } else if (formData.description.trim().length < 10) {
      newErrors.description =
        "Description must contain at least 10 characters.";
    } else if (formData.description.trim().length > 3000) {
      newErrors.description =
        "Description cannot exceed 3000 characters.";
    }

    if (!formData.condition) {
      newErrors.condition = "Please select product condition.";
    }

    const price = Number(formData.price);

    if (
      formData.price === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      newErrors.price = "Enter a valid selling price.";
    }

    if (formData.originalPrice !== "") {
      const originalPrice = Number(formData.originalPrice);

      if (
        !Number.isFinite(originalPrice) ||
        originalPrice < 0
      ) {
        newErrors.originalPrice = "Enter a valid original price.";
      }
    }

    if (selectedImages.length === 0) {
      newErrors.images = "Please upload at least one product image.";
    }

    if (selectedImages.length > MAX_IMAGES) {
      newErrors.images = `Maximum ${MAX_IMAGES} images are allowed.`;
    }

    if (!["Sale", "Exchange", "Both"].includes(formData.listingType)) {
      newErrors.listingType = "Please select a valid listing type.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    try {
      setSubmitting(true);

      const payload = new FormData();

      payload.append("title", formData.title.trim());
      payload.append("category", formData.category);
      payload.append("description", formData.description.trim());
      payload.append("condition", formData.condition);
      payload.append("price", formData.price);

      payload.append(
        "originalPrice",
        formData.originalPrice
      );

      payload.append("college", formData.college.trim());
      payload.append("city", formData.city.trim());
      payload.append("listingType", formData.listingType);

      selectedImages.forEach((image) => {
        payload.append("images", image.file);
      });

      const response = await api.post("/products", payload);

      const product =
        response.data?.product ||
        response.data?.data?.product;

      if (!product?._id) {
        throw new Error(
          "Product was submitted, but the server did not return its ID."
        );
      }

      setCreatedProduct(product);
      setSuccess(true);
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          error.message ||
          "Unable to publish your listing. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    selectedImages.forEach((image) => {
      URL.revokeObjectURL(image.preview);
    });

    setFormData(initialForm);
    setSelectedImages([]);
    setErrors({});
    setSubmitError("");
    setSuccess(false);
    setCreatedProduct(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <main className="sell-page">
      <div className="sell-container">

        <button
          type="button"
          className="sell-back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <section className="sell-heading">
          <span className="sell-eyebrow">
            <Tag size={15} />
            SELL ON JUGAAD BAZAR
          </span>

          <h1>
            Give your stuff a <span>second life.</span>
          </h1>

          <p>
            Turn unused college essentials into someone else's
            next favourite find.
          </p>
        </section>

        {success ? (
          <section className="sell-success">
            <div className="sell-success-icon">
              <CheckCircle2 size={45} />
            </div>

            <span className="sell-success-label">
              LISTING PUBLISHED
            </span>

            <h2>Your product is live!</h2>

            <p>
              Your listing has been successfully published
              to the Jugaad Bazar marketplace.
            </p>

            {createdProduct && (
              <div className="sell-success-product">
                <strong>{createdProduct.title}</strong>
                <span>
                  {createdProduct.category} · ₹
                  {Number(createdProduct.price).toLocaleString("en-IN")}
                </span>
              </div>
            )}

            <div className="sell-success-actions">
              <Button
                onClick={() =>
                  navigate(`/product/${createdProduct._id}`)
                }
              >
                View your listing
                <ArrowRight size={17} />
              </Button>

              <Button
                variant="outline"
                onClick={() => navigate("/marketplace")}
              >
                Explore marketplace
              </Button>

              <button
                type="button"
                className="sell-create-another"
                onClick={resetForm}
              >
                Create another listing
              </button>
            </div>
          </section>
        ) : (
          <div className="sell-form-layout">

            <form
              className="sell-form"
              onSubmit={handleSubmit}
              noValidate
            >

              {/* PRODUCT INFORMATION */}
              <div className="sell-form-section">

                <div className="sell-section-heading">
                  <div className="sell-section-icon">
                    <Package size={20} />
                  </div>

                  <div>
                    <h2>Product information</h2>
                    <p>Tell students what you're listing.</p>
                  </div>
                </div>

                <div className="sell-field">
                  <label htmlFor="title">
                    Product title *
                  </label>

                  <input
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Engineering Mathematics Book"
                    maxLength={120}
                  />

                  {errors.title && (
                    <span className="sell-error">
                      {errors.title}
                    </span>
                  )}
                </div>

                <div className="sell-field">
                  <label htmlFor="category">
                    Category *
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    disabled={loadingCategories || categories.length === 0}
                  >
                    <option value="">
                      {loadingCategories
                        ? "Loading categories..."
                        : "Select a category"}
                    </option>

                    {categories.map((category) => (
                      <option
                        key={category._id || category.slug || category.name}
                        value={category.name}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {categoriesError && (
                    <div className="sell-inline-error">
                      <AlertCircle size={15} />
                      <span>{categoriesError}</span>
                      <button
                        type="button"
                        onClick={() => window.location.reload()}
                      >
                        Retry
                      </button>
                    </div>
                  )}

                  {!loadingCategories &&
                    !categoriesError &&
                    categories.length === 0 && (
                      <span className="sell-error">
                        No active categories are available right now.
                      </span>
                    )}

                  {errors.category && (
                    <span className="sell-error">
                      {errors.category}
                    </span>
                  )}
                </div>

                <div className="sell-field">
                  <label htmlFor="description">
                    Description *
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe the product, its features and any signs of use..."
                    rows={5}
                    maxLength={3000}
                  />

                  <div className="sell-character-count">
                    {formData.description.length}/3000
                  </div>

                  {errors.description && (
                    <span className="sell-error">
                      {errors.description}
                    </span>
                  )}
                </div>

                <div className="sell-field">
                  <label>Product condition *</label>

                  <div className="sell-condition-options">
                    {CONDITIONS.map((condition) => (
                      <button
                        type="button"
                        key={condition}
                        className={
                          formData.condition === condition
                            ? "selected"
                            : ""
                        }
                        onClick={() => {
                          setFormData((previous) => ({
                            ...previous,
                            condition,
                          }));

                          setErrors((previous) => ({
                            ...previous,
                            condition: "",
                          }));
                        }}
                      >
                        {condition}
                      </button>
                    ))}
                  </div>

                  {errors.condition && (
                    <span className="sell-error">
                      {errors.condition}
                    </span>
                  )}
                </div>

              </div>

              {/* PRODUCT PHOTOS */}
              <div className="sell-form-section">

                <div className="sell-section-heading">
                  <div className="sell-section-icon">
                    <Camera size={20} />
                  </div>

                  <div>
                    <h2>Product photos</h2>
                    <p>
                      Upload up to 5 clear product photos.
                    </p>
                  </div>
                </div>

                <div className="sell-image-grid">

                  {selectedImages.map((image, index) => (
                    <div
                      className="sell-image-item"
                      key={image.id}
                    >
                      <img
                        src={image.preview}
                        alt={`Product preview ${index + 1}`}
                      />

                      <button
                        type="button"
                        className="sell-remove-image"
                        onClick={() => removeImage(image.id)}
                        aria-label={`Remove image ${index + 1}`}
                      >
                        <X size={16} />
                      </button>

                      {index === 0 && (
                        <span className="sell-main-image-label">
                          Main photo
                        </span>
                      )}
                    </div>
                  ))}

                  {selectedImages.length < MAX_IMAGES && (
                    <label
                      className="sell-upload-area"
                      htmlFor="productImages"
                    >
                      <ImagePlus size={30} />
                      <strong>Add photo</strong>
                      <span>
                        {selectedImages.length}/{MAX_IMAGES}
                      </span>
                    </label>
                  )}

                </div>

                <input
                  ref={fileInputRef}
                  id="productImages"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={handleImageChange}
                  hidden
                />

                <p className="sell-upload-help">
                  JPG, PNG or WEBP · Maximum 5 MB per image.
                  The first image will be your main product photo.
                </p>

                {errors.images && (
                  <span className="sell-error">
                    {errors.images}
                  </span>
                )}

              </div>

              {/* PRICE */}
              <div className="sell-form-section">

                <div className="sell-section-heading">
                  <div className="sell-section-icon">
                    <IndianRupee size={20} />
                  </div>

                  <div>
                    <h2>Set your price</h2>
                    <p>Choose a fair price for your item.</p>
                  </div>
                </div>

                <div className="sell-price-grid">

                  <div className="sell-field">
                    <label htmlFor="price">
                      Selling price (₹) *
                    </label>

                    <input
                      id="price"
                      name="price"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.price}
                      onChange={handleChange}
                      placeholder="e.g. 250"
                    />

                    {errors.price && (
                      <span className="sell-error">
                        {errors.price}
                      </span>
                    )}
                  </div>

                  <div className="sell-field">
                    <label htmlFor="originalPrice">
                      Original price (₹)
                    </label>

                    <input
                      id="originalPrice"
                      name="originalPrice"
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.originalPrice}
                      onChange={handleChange}
                      placeholder="e.g. 499"
                    />

                    {errors.originalPrice && (
                      <span className="sell-error">
                        {errors.originalPrice}
                      </span>
                    )}
                  </div>

                </div>
              </div>

              {/* PICKUP AND LISTING TYPE */}
              <div className="sell-form-section">

                <div className="sell-section-heading">
                  <div className="sell-section-icon">
                    <Info size={20} />
                  </div>

                  <div>
                    <h2>Pickup & listing type</h2>
                    <p>Help buyers understand your arrangements.</p>
                  </div>
                </div>

                <div className="sell-field">
                  <label htmlFor="college">
                    College / Campus
                  </label>

                  <input
                    id="college"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    placeholder="Enter your college"
                    maxLength={120}
                  />
                </div>

                <div className="sell-field">
                  <label htmlFor="city">
                    City
                  </label>

                  <input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    maxLength={100}
                  />
                </div>

                <div className="sell-field">
                  <label>How would you like to list this item?</label>

                  <div className="sell-listing-options">

                    <button
                      type="button"
                      className={
                        formData.listingType === "Sale"
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        updateListingType("Sale")
                      }
                    >
                      <ShoppingBag size={19} />
                      <strong>For Sale</strong>
                      <span>Sell for money</span>
                    </button>

                    <button
                      type="button"
                      className={
                        formData.listingType === "Exchange"
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        updateListingType("Exchange")
                      }
                    >
                      <Repeat2 size={19} />
                      <strong>Exchange</strong>
                      <span>Swap for another item</span>
                    </button>

                    <button
                      type="button"
                      className={
                        formData.listingType === "Both"
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        updateListingType("Both")
                      }
                    >
                      <Package size={19} />
                      <strong>Both</strong>
                      <span>Sell or exchange</span>
                    </button>

                  </div>

                  {errors.listingType && (
                    <span className="sell-error">
                      {errors.listingType}
                    </span>
                  )}
                </div>

              </div>

              {submitError && (
                <div className="sell-submit-error">
                  <AlertCircle size={18} />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="sell-submit-area">

                <Button
                  type="submit"
                  disabled={submitting || loadingCategories || categories.length === 0}
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="sell-spinner"
                      />
                      Publishing...
                    </>
                  ) : (
                    <>
                      Publish listing
                      <ArrowRight size={18} />
                    </>
                  )}
                </Button>

                <p>
                  By publishing, you confirm that the product
                  information is accurate.
                </p>

              </div>

            </form>

            {/* SIDEBAR */}
            <aside className="sell-sidebar">

              <div className="sell-tips-card">
                <h3>Tips for a great listing</h3>

                <ul>
                  <li>Use clear, well-lit product photos.</li>
                  <li>Be honest about the item's condition.</li>
                  <li>Write a helpful and detailed description.</li>
                  <li>Set a reasonable price for students.</li>
                </ul>
              </div>

              <div className="sell-trust-card">
                <CheckCircle2 size={23} />

                <h3>Campus community first</h3>

                <p>
                  Connect with fellow students and arrange
                  a convenient campus pickup.
                </p>
              </div>

              <div className="sell-reminder-card">
                <MapPin size={20} />

                <div>
                  <strong>Make your listing discoverable</strong>
                  <p>
                    Adding your college and city helps nearby
                    students find your product.
                  </p>
                </div>
              </div>

            </aside>

          </div>
        )}

      </div>
    </main>
  );

  function updateListingType(listingType) {
    setFormData((previous) => ({
      ...previous,
      listingType,
    }));

    setErrors((previous) => ({
      ...previous,
      listingType: "",
    }));
  }
}

export default Sell;
