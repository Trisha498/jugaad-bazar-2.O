
import {
  ShoppingBag,
  Camera,
  BriefcaseBusiness,
  Code2,
  ArrowUpRight,
} from "lucide-react";

import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <span className="footer-logo-icon">
                <ShoppingBag size={21} />
              </span>
              <span>
                jugaad<span className="footer-logo-accent">bazaar</span>
              </span>
            </Link>

            <p className="footer-description">
              Your campus marketplace. Buy smarter, sell easier, and give
              pre-loved products a second life.
            </p>

            <div className="footer-socials">
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Camera size={19} />
              </a>

              <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <BriefcaseBusiness size={19} />
              </a>

              <a href="https://github.com/" target="_blank" rel="noreferrer" aria-label="GitHub">
                <Code2 size={19} />
              </a>
            </div>
          </div>

          <div className="footer-links-group">
            <h4>Explore</h4>
            <Link to="/marketplace">Marketplace</Link>
            <Link to="/exchange">Exchange</Link>
            <Link to="/sell">Sell an item</Link>
            <Link to="/wishlist">Wishlist</Link>
          </div>

          <div className="footer-links-group">
            <h4>Your Account</h4>
            <Link to="/login">Login</Link>
            <Link to="/register">Create account</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/profile">My profile</Link>
          </div>

          <div className="footer-cta">
            <span className="footer-cta-label">CAMPUS LIFE, BUT SMARTER</span>
            <h3>Got something to sell?</h3>
            <p>
              Turn your unused stuff into someone's next favourite find.
            </p>
            <Link to="/sell" className="footer-cta-link">
              Start selling <ArrowUpRight size={17} />
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} Jugaad Bazaar. All rights reserved.
          </p>
          <p>Made for students. Built for smarter jugaads.</p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
