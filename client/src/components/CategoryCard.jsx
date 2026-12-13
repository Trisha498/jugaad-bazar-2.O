
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import "./CategoryCard.css";

function CategoryCard({ category }) {
  const {
    name,
    description,
    icon,
    color,
    itemCount,
    slug,
  } = category;

  return (
    <Link
      to={`/marketplace?category=${slug}`}
      className="category-card"
      style={{ "--category-color": color || "#ff7134" }}
    >
      <div className="category-card-top">
        <div className="category-icon">
          {icon}
        </div>

        <span className="category-arrow">
          <ArrowUpRight size={19} />
        </span>
      </div>

      <div className="category-card-content">
        <h3>{name}</h3>

        <p>{description}</p>

        <span className="category-item-count">
          {itemCount ?? 0} items available
        </span>
      </div>
    </Link>
  );
}

export default CategoryCard;
