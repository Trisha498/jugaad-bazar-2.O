
import { Link } from "react-router-dom";
import { ArrowLeft, Home, Search, Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import "./NotFound.css";

function NotFound() {
  return (
    <div className="not-found-page">
      <Navbar />

      <main className="not-found-main">
        <div className="not-found-decoration decoration-one">✦</div>
        <div className="not-found-decoration decoration-two">✧</div>
        <div className="not-found-decoration decoration-three">✦</div>

        <div className="not-found-content">
          <div className="not-found-badge">
            <Sparkles size={14} />
            OOPS! WRONG TURN
          </div>

          <div className="not-found-number">
            <span>4</span>
            <div className="not-found-zero">
              <Search size={55} strokeWidth={1.5} />
            </div>
            <span>4</span>
          </div>

          <h1>
            Looks like this page
            <br />
            <span>got lost on campus.</span>
          </h1>

          <p>
            The page you're looking for might have moved,
            been removed, or never existed. No worries —
            let's get you back to the good stuff.
          </p>

          <div className="not-found-actions">
            <Link to="/" className="not-found-home-button">
              <Home size={17} />
              Back to homepage
            </Link>

            <Link to="/marketplace" className="not-found-market-button">
              Explore marketplace
              <ArrowLeft size={16} />
            </Link>
          </div>

          <div className="not-found-bottom-note">
            <span className="not-found-note-line" />
            <span>MADE FOR CAMPUS LIFE. BUILT FOR SMARTER JUGAADS.</span>
            <span className="not-found-note-line" />
          </div>
        </div>

        <div className="not-found-bottom-shape" />
      </main>

      <Footer />
    </div>
  );
}

export default NotFound;
