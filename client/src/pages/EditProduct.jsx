
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ImagePlus,
  X,
  Save,
  LoaderCircle,
  Package,
  AlertCircle,
} from "lucide-react";
import api from "../services/api";
import "./EditProduct.css";

const CONDITIONS = ["New", "Like New", "Good", "Fair"];
const LISTING_TYPES = ["Sale", "Exchange", "Both"];
const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const getImageUrl = (image) => {
  if (!image) return "";

  const value =
    typeof image === "string"
      ? image
      : image.url || image.path || image.secure_url || "";

  if (!value) return "";

  if (/^https?:\/\//i.test(value)) return value;

  const baseURL = api.defaults.baseURL || "";
  const origin = baseURL.replace(/\/api\/?$/, "");

  return `${origin}/${value.replace(/^\/+/, "")}`;
};

const getProductFromResponse = (data) =>
  data?.product || data?.data?.product || data?.data || data;

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const previewUrlsRef = useRef([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    condition: "Good",
    price: "",
    originalPrice: "",
    listingType: "Sale",
    college: "",
    city: "",
  });

  const [categories, setCategories] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    return () => {
      previewUrlsRef.current.forEach((url) =>
        URL.revokeObjectURL(url)
      );
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, categoryResponse] =
          await Promise.all([
            api.get(`/products/${id}`),
            api.get("/categories"),
          ]);

        if (!active) return;

        const product = getProductFromResponse(
          productResponse.data
        );

        if (!product?._id) {
          throw new Error("Product could not be found.");
        }

        const categoryData =
          categoryResponse.data?.categories ||
          categoryResponse.data?.data?.categories ||
          categoryResponse.data?.data ||
          [];

        setCategories(
          Array.isArray(categoryData) ? categoryData : []
        );

        setForm({
          title: product.title || "",
          description: product.description || "",
          category:
            typeof product.category === "object"
              ? product.category.name || ""
              : product.category || "",
          condition: product.condition || "Good",
          price: product.price ?? "",
          originalPrice: product.originalPrice ?? "",
          listingType: product.listingType || "Sale",
          college: product.college || "",
          city: product.city || "",
        });

        setExistingImages(
          Array.isArray(product.images) ? product.images : []
        );
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load product details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [id]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageSelection = (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    setError("");

    const availableSlots =
      MAX_IMAGES - existingImages.length - newImages.length;

    if (availableSlots <= 0) {
      setError(`You can upload a maximum of ${MAX_IMAGES} images.`);
      return;
    }

    const validFiles = [];

    for (const file of files) {
      if (!file.type.startsWith("image/")) {
        setError("Please select valid image files.");
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(`${file.name} exceeds the 5MB file limit.`);
        continue;
      }

      if (validFiles.length < availableSlots) {
        validFiles.push(file);
      }
    }

    const prepared = validFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));

    previewUrlsRef.current.push(
      ...prepared.map((item) => item.preview)
    );

    setNewImages((previous) => [...previous, ...prepared]);
  };

  const removeExistingImage = (index) => {
    setExistingImages((previous) =>
      previous.filter((_, i) => i !== index)
    );
  };

  const removeNewImage = (index) => {
    setNewImages((previous) => {
      const removed = previous[index];

      if (removed?.preview) {
        URL.revokeObjectURL(removed.preview);
        previewUrlsRef.current =
          previewUrlsRef.current.filter(
            (url) => url !== removed.preview
          );
      }

      return previous.filter((_, i) => i !== index);
    });
  };

  const validateForm = () => {
    if (!form.title.trim()) return "Product title is required.";
    if (!form.description.trim()) return "Description is required.";
    if (!form.category) return "Please select a category.";
    if (!form.condition) return "Please select product condition.";
    if (form.price === "" || Number(form.price) < 0) {
      return "Please enter a valid selling price.";
    }

    if (
      form.originalPrice !== "" &&
      Number(form.originalPrice) < 0
    ) {
      return "Original price cannot be negative.";
    }

    if (existingImages.length + newImages.length === 0) {
      return "At least one product image is required.";
    }

    if (existingImages.length + newImages.length > MAX_IMAGES) {
      return "You can keep a maximum of five images.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        formData.append(key, value);
      });

      formData.append(
        "keepImages",
        JSON.stringify(existingImages)
      );

      newImages.forEach(({ file }) => {
        formData.append("images", file);
      });

      await api.patch(`/products/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setSuccess("Product updated successfully.");

      setTimeout(() => {
        navigate(`/product/${id}`);
      }, 700);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="edit-product-page">
        <div className="edit-product-loading">
          <LoaderCircle className="edit-spin" size={32} />
          <p>Loading product details...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="edit-product-page">
      <div className="edit-product-container">
        <button
          type="button"
          className="edit-back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <header className="edit-product-header">
          <div className="edit-header-icon">
            <Package size={25} />
          </div>

          <div>
            <span className="edit-eyebrow">YOUR LISTING</span>
            <h1>Edit Product</h1>
            <p>Update your product details and images.</p>
          </div>
        </header>

        {error && (
          <div className="edit-alert edit-alert-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {success && (
          <div className="edit-alert edit-alert-success">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="edit-product-form">
          <section className="edit-form-section">
            <div className="edit-section-heading">
              <h2>Basic information</h2>
              <p>Tell buyers what you are listing.</p>
            </div>

            <label className="edit-field">
              <span>Product title *</span>
              <input
                name="title"
                value={form.title}
                onChange={updateField}
                maxLength={100}
                placeholder="e.g. Engineering Mathematics Book"
                required
              />
            </label>

            <label className="edit-field">
              <span>Description *</span>
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                rows={5}
                maxLength={2000}
                placeholder="Describe your product..."
                required
              />
              <small>{form.description.length}/2000 characters</small>
            </label>

            <div className="edit-form-grid">
              <label className="edit-field">
                <span>Category *</span>
                <select
                  name="category"
                  value={form.category}
                  onChange={updateField}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option
                      key={category._id || category.slug || category.name}
                      value={category.name}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="edit-field">
                <span>Condition *</span>
                <select
                  name="condition"
                  value={form.condition}
                  onChange={updateField}
                  required
                >
                  {CONDITIONS.map((condition) => (
                    <option key={condition} value={condition}>
                      {condition}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="edit-form-section">
            <div className="edit-section-heading">
              <h2>Pricing and listing type</h2>
              <p>Set your price and choose how you want to list it.</p>
            </div>

            <div className="edit-form-grid">
              <label className="edit-field">
                <span>Selling price (₹) *</span>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={updateField}
                  min="0"
                  step="0.01"
                  required
                />
              </label>

              <label className="edit-field">
                <span>Original price (₹)</span>
                <input
                  type="number"
                  name="originalPrice"
                  value={form.originalPrice}
                  onChange={updateField}
                  min="0"
                  step="0.01"
                  placeholder="Optional"
                />
              </label>
            </div>

            <label className="edit-field">
              <span>Listing type *</span>
              <select
                name="listingType"
                value={form.listingType}
                onChange={updateField}
                required
              >
                {LISTING_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>
          </section>

          <section className="edit-form-section">
            <div className="edit-section-heading">
              <h2>Pickup location</h2>
              <p>Help nearby students find your listing.</p>
            </div>

            <div className="edit-form-grid">
              <label className="edit-field">
                <span>College / University</span>
                <input
                  name="college"
                  value={form.college}
                  onChange={updateField}
                  placeholder="Your college"
                />
              </label>

              <label className="edit-field">
                <span>City</span>
                <input
                  name="city"
                  value={form.city}
                  onChange={updateField}
                  placeholder="Your city"
                />
              </label>
            </div>
          </section>

          <section className="edit-form-section">
            <div className="edit-section-heading">
              <h2>Product images</h2>
              <p>
                Keep or remove existing images and upload new ones.
                Maximum five images, 5MB each.
              </p>
            </div>

            <div className="edit-image-grid">
              {existingImages.map((image, index) => (
                <div className="edit-image-card" key={`old-${index}`}>
                  <img
                    src={getImageUrl(image)}
                    alt={`Product ${index + 1}`}
                  />
                  <span className="edit-image-label">Existing</span>
                  <button
                    type="button"
                    onClick={() => removeExistingImage(index)}
                    aria-label="Remove existing image"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}

              {newImages.map((image, index) => (
                <div className="edit-image-card" key={image.preview}>
                  <img
                    src={image.preview}
                    alt={`New upload ${index + 1}`}
                  />
                  <span className="edit-image-label edit-new-label">
                    New
                  </span>
                  <button
                    type="button"
                    onClick={() => removeNewImage(index)}
                    aria-label="Remove new image"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}

              {existingImages.length + newImages.length < MAX_IMAGES && (
                <button
                  type="button"
                  className="edit-image-upload"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus size={27} />
                  <span>Add images</span>
                  <small>
                    {existingImages.length + newImages.length}/{MAX_IMAGES}
                  </small>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleImageSelection}
            />
          </section>

          <div className="edit-form-actions">
            <button
              type="button"
              className="edit-cancel-button"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="edit-save-button"
              disabled={saving}
            >
              {saving ? (
                <>
                  <LoaderCircle className="edit-spin" size={18} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default EditProduct;
