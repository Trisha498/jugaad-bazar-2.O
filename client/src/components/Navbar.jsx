
import React, { useState } from "react";
import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";
import {
  Menu,
  X,
  Search,
  ShoppingBag,
  MessageCircle,
  UserRound,
  LayoutDashboard,
  Heart,
  Package,
  LogOut,
  ChevronDown,
  Plus,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();

    const query = searchText.trim();

    if (query) {
      navigate(`/marketplace?search=${encodeURIComponent(query)}`);
      setMobileOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setProfileOpen(false);
      setMobileOpen(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const closeMobile = () => {
    setMobileOpen(false);
  };

  const getInitials = () => {
    if (!user?.name) return "U";

    return user.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" onClick={closeMobile}>
          <span className="navbar-logo-icon">
            <ShoppingBag size={21} />
          </span>

          <span className="navbar-logo-text">
            Jugaad<span>Bazaar</span>
            <small>STUDENT MARKETPLACE</small>
          </span>
        </Link>

        {/* Desktop search */}
        <form className="navbar-search" onSubmit={handleSearch}>
          <Search size={17} />

          <input
            type="search"
            placeholder="Find books, gadgets, notes..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />

          <button type="submit">Search</button>
        </form>

        {/* Desktop navigation */}
        <nav className="navbar-links">
          <NavLink to="/" end>
            Home
          </NavLink>

          <NavLink to="/marketplace">
            Explore
          </NavLink>

          <NavLink to="/exchange">
            Exchange
          </NavLink>
        </nav>

        {/* Right actions */}
        <div className="navbar-actions">
          {user ? (
            <>
              <NotificationBell />

              <Link
                to="/chat"
                className="navbar-icon-link"
                title="Messages"
              >
                <MessageCircle size={19} />
              </Link>

              <Link to="/sell" className="navbar-sell-button">
                <Plus size={16} />
                <span>Sell Item</span>
              </Link>

              <div className="navbar-profile">
                <button
                  className="navbar-profile-trigger"
                  onClick={() => setProfileOpen((previous) => !previous)}
                  aria-expanded={profileOpen}
                >
                  {user.avatar ? (
                    <img
                      src={
                        user.avatar.startsWith("http")
                          ? user.avatar
                          : `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}`
                              .replace(/\/api\/?$/, "") + user.avatar
                      }
                      alt={user.name || "Profile"}
                    />
                  ) : (
                    <span className="navbar-avatar-placeholder">
                      {getInitials()}
                    </span>
                  )}

                  <ChevronDown size={14} />
                </button>

                {profileOpen && (
                  <div className="navbar-profile-menu">
                    <div className="navbar-profile-info">
                      <strong>{user.name || "Student"}</strong>
                      <span>{user.email || "Student account"}</span>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setProfileOpen(false)}
                    >
                      <LayoutDashboard size={16} />
                      Dashboard
                    </Link>

                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                    >
                      <UserRound size={16} />
                      My Profile
                    </Link>

                    <Link
                      to="/wishlist"
                      onClick={() => setProfileOpen(false)}
                    >
                      <Heart size={16} />
                      Wishlist
                    </Link>

                    <Link
                      to="/my-listings"
                      onClick={() => setProfileOpen(false)}
                    >
                      <Package size={16} />
                      My Listings
                    </Link>

                    <Link
                      to="/my-orders"
                      onClick={() => setProfileOpen(false)}
                    >
                      <ShoppingBag size={16} />
                      My Orders
                    </Link>

                    <Link
                      to="/notifications"
                      onClick={() => setProfileOpen(false)}
                    >
                      <MessageCircle size={16} />
                      Notifications
                    </Link>

                    <button
                      className="navbar-logout"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="navbar-auth-actions">
              <Link to="/login" className="navbar-login">
                Login
              </Link>

              <Link to="/register" className="navbar-register">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          className="navbar-mobile-toggle"
          onClick={() => setMobileOpen((previous) => !previous)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="navbar-mobile-menu">
          <form className="navbar-mobile-search" onSubmit={handleSearch}>
            <Search size={17} />

            <input
              type="search"
              placeholder="Search products..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
            />

            <button type="submit">Go</button>
          </form>

          <NavLink to="/" end onClick={closeMobile}>
            Home
          </NavLink>

          <NavLink to="/marketplace" onClick={closeMobile}>
            Explore Marketplace
          </NavLink>

          <NavLink to="/exchange" onClick={closeMobile}>
            Exchange
          </NavLink>

          {user ? (
            <>
              <NavLink to="/dashboard" onClick={closeMobile}>
                Dashboard
              </NavLink>

              <NavLink to="/profile" onClick={closeMobile}>
                My Profile
              </NavLink>

              <NavLink to="/wishlist" onClick={closeMobile}>
                Wishlist
              </NavLink>

              <NavLink to="/my-listings" onClick={closeMobile}>
                My Listings
              </NavLink>

              <NavLink to="/my-orders" onClick={closeMobile}>
                My Orders
              </NavLink>

              <NavLink to="/chat" onClick={closeMobile}>
                Messages
              </NavLink>

              <NavLink to="/notifications" onClick={closeMobile}>
                Notifications
              </NavLink>

              <NavLink to="/sell" onClick={closeMobile}>
                Sell an Item
              </NavLink>

              <button
                className="navbar-mobile-logout"
                onClick={handleLogout}
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={closeMobile}>
                Login
              </NavLink>

              <NavLink to="/register" onClick={closeMobile}>
                Register
              </NavLink>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
