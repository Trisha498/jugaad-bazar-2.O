
import { LoaderCircle } from "lucide-react";
import "./Loader.css";

function Loader({ text = "Loading...", fullScreen = false }) {
  return (
    <div className={`loader-wrapper ${fullScreen ? "loader-fullscreen" : ""}`}>
      <LoaderCircle className="loader-spinner" size={38} />

      <p>{text}</p>
    </div>
  );
}

export default Loader;
