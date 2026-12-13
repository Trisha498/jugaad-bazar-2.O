import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, Power, X, FolderOpen, RefreshCw } from "lucide-react";
import api from "../../services/api";
import "./AdminCategories.css";

const emptyForm = {
  name: "",
  description: "",
  icon: "package",
};

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [success, setSuccess] = useState("");

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/categories/admin");
      const data = response.data;
      setCategories(Array.isArray(data) ? data : data.categories || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Categories load করা যায়নি। Admin access এবং backend route check করো।"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesSearch =
        category.name?.toLowerCase().includes(search.toLowerCase()) ||
        category.description?.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && category.isActive) ||
        (filter === "inactive" && !category.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, filter]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm(emptyForm);
    setModalOpen(true);
    setError("");
    setSuccess("");
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name || "",
      description: category.description || "",
      icon: category.icon || "package",
    });
    setModalOpen(true);
    setError("");
    setSuccess("");
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingCategory(null);
    setForm(emptyForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.name.trim().length < 2) {
      setError("Category name কমপক্ষে 2 characters হতে হবে।");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        icon: form.icon.trim() || "package",
      };

      if (editingCategory) {
        await api.patch(`/categories/admin/${editingCategory._id}`, payload);
        setSuccess("Category successfully updated.");
      } else {
        await api.post("/categories/admin", payload);
        setSuccess("New category successfully created.");
      }

      setModalOpen(false);
      setEditingCategory(null);
      setForm(emptyForm);
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Category save করা যায়নি। আবার চেষ্টা করো।"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (category) => {
    const action = category.isActive ? "deactivate" : "activate";

    if (
      !window.confirm(
        `তুমি কি "${category.name}" category-টি ${action} করতে চাও?`
      )
    ) {
      return;
    }

    try {
      setActionId(category._id);
      setError("");
      await api.patch(`/categories/admin/${category._id}/toggle`);
      setSuccess(
        `${category.name} category ${action === "activate" ? "activated" : "deactivated"}.`
      );
      await fetchCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Category status update করা যায়নি।"
      );
    } finally {
      setActionId(null);
    }
  };

  const activeCount = categories.filter((item) => item.isActive).length;
  const inactiveCount = categories.length - activeCount;

  return (
    <div className="admin-categories-page">
      <div className="admin-categories-header">
        <div>
          <span className="admin-page-eyebrow">MANAGE MARKETPLACE</span>
          <h1>Categories</h1>
          <p>Manage the categories available in Jugaad Bazaar.</p>
        </div>

        <button className="category-primary-btn" onClick={openCreateModal}>
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {success && (
        <div className="category-success-message">
          {success}
          <button onClick={() => setSuccess("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="category-error-message">
          {error}
          <button onClick={() => setError("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="category-stats-grid">
        <div className="category-stat-card">
          <div className="category-stat-icon purple">
            <FolderOpen size={20} />
          </div>
          <div>
            <span>Total Categories</span>
            <strong>{categories.length}</strong>
          </div>
        </div>

        <div className="category-stat-card">
          <div className="category-stat-icon green">
            <Power size={20} />
          </div>
          <div>
            <span>Active</span>
            <strong>{activeCount}</strong>
          </div>
        </div>

        <div className="category-stat-card">
          <div className="category-stat-icon grey">
            <FolderOpen size={20} />
          </div>
          <div>
            <span>Inactive</span>
            <strong>{inactiveCount}</strong>
          </div>
        </div>
      </div>

      <div className="category-toolbar">
        <div className="category-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search categories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          aria-label="Filter categories"
        >
          <option value="all">All Categories</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>

        <button
          className="category-refresh-btn"
          onClick={fetchCategories}
          disabled={loading}
          title="Refresh categories"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      <div className="category-table-card">
        <div className="category-table-heading">
          <div>
            <h2>All Categories</h2>
            <p>{filteredCategories.length} categories found</p>
          </div>
        </div>

        {loading ? (
          <div className="category-state">
            <div className="category-loader" />
            <p>Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="category-state">
            <FolderOpen size={38} />
            <h3>No categories found</h3>
            <p>Try another search or create a new category.</p>
          </div>
        ) : (
          <div className="category-table-scroll">
            <table className="category-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Slug</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category._id}>
                    <td>
                      <div className="category-name-cell">
                        <div className="category-item-icon">
                          <FolderOpen size={18} />
                        </div>
                        <strong>{category.name}</strong>
                      </div>
                    </td>

                    <td className="category-description-cell">
                      {category.description || "No description"}
                    </td>

                    <td>
                      <code>{category.slug}</code>
                    </td>

                    <td>
                      <span
                        className={`category-status ${
                          category.isActive ? "active" : "inactive"
                        }`}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="category-actions">
                        <button
                          className="category-edit-btn"
                          onClick={() => openEditModal(category)}
                          title="Edit category"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className={`category-toggle-btn ${
                            category.isActive ? "deactivate" : "activate"
                          }`}
                          onClick={() => handleToggle(category)}
                          disabled={actionId === category._id}
                          title={category.isActive ? "Deactivate" : "Activate"}
                        >
                          <Power size={16} />
                          {actionId === category._id
                            ? "Updating..."
                            : category.isActive
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="category-modal-backdrop" onMouseDown={closeModal}>
          <div
            className="category-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="category-modal-header">
              <div>
                <span>MARKETPLACE SETTINGS</span>
                <h2>{editingCategory ? "Edit Category" : "Add Category"}</h2>
              </div>
              <button onClick={closeModal} disabled={saving}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="category-name">Category Name *</label>
              <input
                id="category-name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Books & Notes"
                maxLength={50}
                required
              />

              <label htmlFor="category-description">Description</label>
              <textarea
                id="category-description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Write a short category description..."
                maxLength={250}
                rows={3}
              />

              <label htmlFor="category-icon">Icon name</label>
              <input
                id="category-icon"
                name="icon"
                value={form.icon}
                onChange={handleChange}
                placeholder="package"
              />
              <small>
                Icon identifier for future category icon integration.
              </small>

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="category-primary-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;