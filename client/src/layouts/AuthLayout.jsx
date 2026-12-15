
import { Link, Outlet } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";

import "./AuthLayout.css";

function AuthLayout() {
  return (
    <div className="auth-layout">
      <header className="auth-layout-header">
        <Link to="/" className="auth-layout-logo">
          <span className="auth-layout-logo-icon">
            <Sparkles size={20} />
          </span>

          <span>
            jugaad<span className="auth-layout-brand-accent">bazaar</span>
          </span>
        </Link>

        <div className="auth-layout-header-actions">
          <Link to="/" className="auth-layout-back">
            <ArrowLeft size={16} />
            Back to home
          </Link>
        </div>
      </header>

      <main className="auth-layout-content">
        <Outlet />
      </main>

      <footer className="auth-layout-footer">
        Made for campus life. Built for smarter jugaads.
      </footer>
    </div>
  );
}

export default AuthLayout;
