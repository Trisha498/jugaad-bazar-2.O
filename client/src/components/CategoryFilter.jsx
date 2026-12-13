import React, { useEffect, useState } from "react";
import { FolderOpen, RefreshCw } from "lucide-react";
import api from "../services/api";
import "./CategoryFilter.css";

const CategoryFilter = ({ selectedCategory, onCategoryChange }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/categories");
        const data = response.data;

        if (mounted) {
          setCategories(
            Array.isArray(data) ? data : data.categories || []
          );
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              "Categories load করা যায়নি।"
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchCategories();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="dynamic-category-loading">
        <RefreshCw size={15} />
        Loading categories...
      </div>
    );
  }

  if (error) {
    return <p className="dynamic-category-error">{error}</p>;
  }

  return (
    <div className="dynamic-category-filter">
      <div className="dynamic-category-heading">
        <FolderOpen size={17} />
        <span>Categories</span>
      </div>

      <button
        type="button"
        className={`dynamic-category-option ${
          !selectedCategory ? "selected" : ""
        }`}
        onClick={() => onCategoryChange("")}
      >
        <span>All Categories</span>
      </button>

      {categories.map((category) => (
        <button
          type="button"
          key={category._id}
          className={`dynamic-category-option ${
            selectedCategory === category.name ||
            selectedCategory === category.slug
              ? "selected"
              : ""
          }`}
          onClick={() => onCategoryChange(category.name)}
        >
          <span>{category.name}</span>
        </button>
      ))}

      {categories.length === 0 && (
        <p className="dynamic-category-empty">
          No categories available yet.
        </p>
      )}
    </div>
  );
};

export default CategoryFilter;