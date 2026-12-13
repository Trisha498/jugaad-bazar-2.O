
import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  Package,
  ShoppingBag,
  Heart,
  ArrowLeftRight,
  Store,
  Home,
  LogOut,
  Sparkles,
} from "lucide-react";

import "./DashboardLayout.css";

const navigation = [
  { label: "Overview", path: "/dashboard", icon: LayoutDashboard },
  { label: "My Profile", path: "/profile", icon: UserRound },
  { label: "My Listings", path: "/my-listings", icon: Package },
  { label: "My Orders", path: "/my-orders", icon: ShoppingBag },
  { label: "Wishlist", path: "/wishlist", icon: Heart },
  { label: "Exchanges", path: "/exchange", icon: ArrowLeftRight },
];

function DashboardLayout() {
  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-brand">
          <span className="dashboard-brand-icon">
            <Sparkles size={20} />
          </span>
          <span>
            jugaad<span>bazaar</span>
          </span>
        </Link>

        <div className="dashboard-sidebar-heading">
          STUDENT SPACE
        </div>

        <nav className="dashboard-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/dashboard"}
                className={({ isActive }) =>
                  `dashboard-nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-bottom">
          <Link to="/marketplace" className="dashboard-marketplace-link">
            <Store size={18} />
            Explore Marketplace
          </Link>

          <Link to="/" className="dashboard-home-link">
            <Home size={17} />
            Back to website
          </Link>

          <button
            type="button"
            className="dashboard-logout-button"
            onClick={() => {
              alert("Logout will be connected to authentication later.");
            }}
          >
            <LogOut size={17} />
            Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-layout-main">
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-topbar-label">
              JUGAAD BAZAR / STUDENT SPACE
            </span>
            <h2>Your Campus Hub</h2>
          </div>

          <Link to="/marketplace" className="dashboard-topbar-button">
            <Store size={17} />
            Explore
          </Link>
        </header>

        <div className="dashboard-layout-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default DashboardLayout;
