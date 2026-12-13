
import { LoaderCircle } from "lucide-react";
import "./Button.css";

function Button({
  children,
  variant = "primary",
  size = "medium",
  type = "button",
  loading = false,
  disabled = false,
  onClick,
  className = "",
}) {
  return (
    <button
      type={type}
      className={`custom-button button-${variant} button-${size} ${className}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading ? (
        <>
          <LoaderCircle size={18} className="button-loader" />
          Please wait...
        </>
      ) : (
        children
      )}
    </button>
  );
}

export default Button;
