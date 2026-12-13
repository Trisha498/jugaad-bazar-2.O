
import { PackageOpen, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import "./EmptyState.css";

function EmptyState({
  icon: Icon = PackageOpen,
  title = "Nothing here yet",
  description = "Looks like there is nothing to show right now.",
  buttonText,
  buttonLink,
}) {
  return (
    <div className="empty-state">

      <div className="empty-state-icon">
        <Icon size={38} strokeWidth={1.6} />
      </div>

      <h3>{title}</h3>

      <p>{description}</p>

      {buttonText && buttonLink && (
        <Link to={buttonLink} className="empty-state-button">
          {buttonText}
          <ArrowRight size={17} />
        </Link>
      )}

    </div>
  );
}

export default EmptyState;
