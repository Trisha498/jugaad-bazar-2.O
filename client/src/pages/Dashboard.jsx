
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  ShoppingBag,
  Package,
  Heart,
  Repeat2,
  Plus,
  TrendingUp,
  Leaf,
  Clock3,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import "./Dashboard.css";

const stats = [
  {
    label: "My Listings",
    value: "08",
    note: "Items you've posted",
    icon: Package,
    color: "orange",
    link: "/my-listings",
  },
  {
    label: "My Orders",
    value: "04",
    note: "Your purchase activity",
    icon: ShoppingBag,
    color: "blue",
    link: "/my-orders",
  },
  {
    label: "Wishlist",
    value: "12",
    note: "Items saved for later",
    icon: Heart,
    color: "pink",
    link: "/wishlist",
  },
  {
    label: "Exchanges",
    value: "03",
    note: "Your swap activities",
    icon: Repeat2,
    color: "purple",
    link: "/exchange",
  },
];

const activities = [
  {
    icon: CheckCircle2,
    title: "Listing published",
    description: "Engineering Mathematics — Semester 2",
    time: "Recently",
    color: "green",
  },
  {
    icon: Heart,
    title: "Product added to wishlist",
    description: "Scientific Calculator",
    time: "Earlier",
    color: "pink",
  },
  {
    icon: Repeat2,
    title: "Exchange request",
    description: "Your exchange activity",
    time: "Yesterday",
    color: "purple",
  },
];

const recommendations = [
  {
    id: 1,
    name: "Engineering Mathematics",
    category: "TEXTBOOK",
    price: "₹250",
    originalPrice: "₹450",
    condition: "Good condition",
    image: "/images/engineering-mathematics.jpg",
    color: "orange",
  },
  {
    id: 2,
    name: "Scientific Calculator",
    category: "ELECTRONICS",
    price: "₹550",
    originalPrice: "₹850",
    condition: "Like new",
    image: "/images/scientific-calculator.jpg",
    color: "blue",
  },
  {
    id: 3,
    name: "Laptop Stand",
    category: "ACCESSORIES",
    price: "₹300",
    originalPrice: "₹500",
    condition: "Good condition",
    image: "/images/laptop-stand.jpg",
    color: "purple",
  },
];

function Dashboard() {
  return (
    <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-content">
          <span className="dashboard-greeting">
            <Sparkles size={15} />
            YOUR CAMPUS SPACE
          </span>

          <h1>
            Hey, Student! <span>👋</span>
          </h1>

          <p>
            Your campus marketplace is ready. Discover deals, manage your
            listings and make smarter swaps.
          </p>

          <div className="dashboard-welcome-actions">
            <Link to="/marketplace" className="dashboard-primary-action">
              Explore marketplace
              <ArrowRight size={17} />
            </Link>

            <Link to="/sell" className="dashboard-secondary-action">
              <Plus size={17} />
              Sell an item
            </Link>
          </div>
        </div>

        <div className="dashboard-welcome-art">
          <div className="dashboard-art-circle dashboard-art-circle-one" />
          <div className="dashboard-art-circle dashboard-art-circle-two" />

          <div className="dashboard-art-card dashboard-art-card-main">
            <span className="dashboard-art-emoji">🛍️</span>
            <strong>Smart finds.</strong>
            <span>Better campus life.</span>
          </div>

          <div className="dashboard-art-floating dashboard-art-floating-one">
            ♡
          </div>

          <div className="dashboard-art-floating dashboard-art-floating-two">
            ✳
          </div>
        </div>
      </section>

      <section className="dashboard-stats-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-section-label">YOUR ACTIVITY</span>
            <h2>Dashboard overview</h2>
          </div>

          <span className="dashboard-demo-label">DEMO DATA</span>
        </div>

        <div className="dashboard-stats-grid">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                to={stat.link}
                className="dashboard-stat-card"
                key={stat.label}
              >
                <div className="dashboard-stat-top">
                  <span className={`dashboard-stat-icon ${stat.color}`}>
                    <Icon size={20} />
                  </span>

                  <ArrowUpRight
                    size={18}
                    className="dashboard-stat-arrow"
                  />
                </div>

                <strong className="dashboard-stat-value">
                  {stat.value}
                </strong>

                <span className="dashboard-stat-label">
                  {stat.label}
                </span>

                <span className="dashboard-stat-note">{stat.note}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="dashboard-main-grid">
        <div className="dashboard-panel dashboard-activity-panel">
          <div className="dashboard-panel-heading">
            <div>
              <span className="dashboard-section-label">WHAT'S HAPPENING</span>
              <h2>Recent activity</h2>
            </div>

            <span className="dashboard-heading-icon">
              <Clock3 size={18} />
            </span>
          </div>

          <div className="dashboard-activity-list">
            {activities.map((activity, index) => {
              const Icon = activity.icon;

              return (
                <div className="dashboard-activity-item" key={index}>
                  <span className={`dashboard-activity-icon ${activity.color}`}>
                    <Icon size={18} />
                  </span>

                  <div className="dashboard-activity-details">
                    <strong>{activity.title}</strong>
                    <span>{activity.description}</span>
                  </div>

                  <span className="dashboard-activity-time">
                    {activity.time}
                  </span>
                </div>
              );
            })}
          </div>

          <Link to="/my-orders" className="dashboard-panel-link">
            View all activity
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="dashboard-panel dashboard-impact-panel">
          <div className="dashboard-impact-icon">
            <Leaf size={23} />
          </div>

          <span className="dashboard-section-label">SMARTER & GREENER</span>
          <h2>Small swaps. Big impact.</h2>

          <p>
            Reusing pre-loved products can help students save money and reduce
            unnecessary waste.
          </p>

          <div className="dashboard-impact-number">
            <strong>12</strong>
            <span>Items reused</span>
          </div>

          <div className="dashboard-impact-progress">
            <span />
          </div>

          <span className="dashboard-impact-footnote">
            Illustrative demo statistic — not a verified personal impact.
          </span>
        </div>
      </section>

      <section className="dashboard-recommendations">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-section-label">PICKED FOR CAMPUS LIFE</span>
            <h2>Explore student essentials</h2>
          </div>

          <Link to="/marketplace" className="dashboard-view-all">
            Explore all
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="dashboard-recommendation-grid">
          {recommendations.map((product) => (
            <Link
              to="/marketplace"
              className="dashboard-recommendation-card"
              key={product.id}
            >
              <div className={`dashboard-product-visual ${product.color}`}>
                <span className="dashboard-product-category">
                  {product.category}
                </span>

                <img
                  className="dashboard-product-image"
                  src={product.image}
                  alt={product.name}
                />

                <span className="dashboard-product-badge">
                  STUDENT PICK
                </span>
              </div>

              <div className="dashboard-product-info">
                <strong>{product.name}</strong>
                <span className="dashboard-product-condition">
                  {product.condition}
                </span>

                <div className="dashboard-product-pricing">
                  <strong>{product.price}</strong>
                  <span>{product.originalPrice}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="dashboard-bottom-banner">
        <div className="dashboard-bottom-banner-icon">
          <TrendingUp size={24} />
        </div>

        <div>
          <strong>Have something you no longer need?</strong>
          <p>Give it a second life and earn from your unused stuff.</p>
        </div>

        <Link to="/sell">
          List an item
          <ArrowRight size={17} />
        </Link>
      </section>
    </div>
  );
}

export default Dashboard;
