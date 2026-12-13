
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calculator,
  Laptop,
  Shirt,
  Headphones,
  Recycle,
  ShieldCheck,
  Users,
  Sparkles,
  TrendingUp,
  Package,
  LoaderCircle,
} from "lucide-react";

import SearchBar from "../components/SearchBar";
import CategoryCard from "../components/CategoryCard";
import ProductCard from "../components/ProductCard";
import Button from "../components/Button";
import api from "../services/api";

import "./Home.css";

const API_ORIGIN = (
  api.defaults.baseURL || "http://localhost:5000/api"
).replace(/\/api\/?$/, "");

const getImageUrl = (image) => {
  if (!image) return "";

  const path =
    typeof image === "string"
      ? image
      : image.url || image.path;

  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
};

const categories = [
  {
    name: "Books & Notes",
    description: "Textbooks, semester notes and study materials.",
    icon: <BookOpen size={26} />,
    color: "#ff7134",
    itemCount: 120,
    slug: "books-notes",
  },
  {
    name: "Electronics",
    description: "Laptops, headphones and useful gadgets.",
    icon: <Laptop size={26} />,
    color: "#5368df",
    itemCount: 85,
    slug: "electronics",
  },
  {
    name: "Fashion",
    description: "Campus fashion, bags and everyday wear.",
    icon: <Shirt size={26} />,
    color: "#d45b91",
    itemCount: 64,
    slug: "fashion",
  },
  {
    name: "Stationery",
    description: "Scientific calculators and academic tools.",
    icon: <Calculator size={26} />,
    color: "#21865b",
    itemCount: 42,
    slug: "stationery",
  },
  {
    name: "Accessories",
    description: "Headphones, stationery and college essentials.",
    icon: <Headphones size={26} />,
    color: "#9a65d5",
    itemCount: 76,
    slug: "accessories",
  },
];

function Home() {
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    try {
      setProductsLoading(true);

      const response = await api.get("/products", {
        params: {
          limit: 4,
          page: 1,
          sort: "newest",
        },
      });

      const data = response.data || {};

      const productList =
        data.products ||
        data.data?.products ||
        (Array.isArray(data.data) ? data.data : []);

      setProducts(productList.slice(0, 4));
    } catch (error) {
      console.error(
        "Unable to load home products:",
        error.response?.data || error.message
      );
      setProducts([]);
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <main>
      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="container home-hero-grid">
          <div className="home-hero-content">
            <div className="hero-label">
              <Sparkles size={15} />
              THE STUDENT MARKETPLACE
            </div>

            <h1>
              Your campus.
              <br />
              Your community.
              <br />
              <span>Your Jugaad.</span>
            </h1>

            <p className="home-hero-description">
              Buy smarter, sell faster and exchange what you don't need.
              Discover a marketplace built especially for students.
            </p>

            <div className="home-hero-actions">
              <Button
                onClick={() => {
                  window.location.href = "/marketplace";
                }}
              >
                Explore Marketplace
                <ArrowRight size={18} />
              </Button>

              <Button
                variant="outline"
                onClick={() => {
                  window.location.href = "/sell";
                }}
              >
                Start Selling
                <ArrowUpRight size={18} />
              </Button>
            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <Users size={18} />
                <span>Student community</span>
              </div>

              <div className="trust-item">
                <ShieldCheck size={18} />
                <span>College-focused</span>
              </div>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="hero-image-main">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1000"
                alt="Students studying together"
              />
            </div>

            <div className="hero-floating-card floating-card-top">
              <div className="floating-icon orange">
                <Recycle size={21} />
              </div>
              <div>
                <strong>Reuse. Resell. Repeat.</strong>
                <span>Make every item count.</span>
              </div>
            </div>

            <div className="hero-floating-card floating-card-bottom">
              <div className="floating-icon purple">
                <TrendingUp size={21} />
              </div>
              <div>
                <strong>Spend less</strong>
                <span>Find student-friendly deals.</span>
              </div>
            </div>

            <div className="hero-decoration hero-decoration-one" />
            <div className="hero-decoration hero-decoration-two" />
          </div>
        </div>

        <div className="container hero-search-container">
          <div className="hero-search-content">
            <div>
              <span>FIND YOUR NEXT JUGAAD</span>
              <h3>What are you looking for?</h3>
            </div>

            <div className="hero-search-box">
              <SearchBar />
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="section-padding home-category-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                EXPLORE THE CAMPUS
              </span>
              <h2>Find your kind of stuff.</h2>
              <p>
                From textbooks to tech, discover what students are sharing.
              </p>
            </div>

            <a href="/marketplace" className="section-link">
              View all categories
              <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="home-category-grid">
            {categories.map((category) => (
              <CategoryCard
                key={category.slug}
                category={category}
              />
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCT SECTION */}
      <section className="section-padding home-product-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                STUDENT FAVOURITES
              </span>
              <h2>Deals worth discovering.</h2>
              <p>
                Great finds, affordable prices and a second life for your stuff.
              </p>
            </div>

            <a href="/marketplace" className="section-link">
              Explore marketplace
              <ArrowUpRight size={17} />
            </a>
          </div>

          {productsLoading ? (
            <div className="marketplace-loading">
              <LoaderCircle
                size={32}
                className="marketplace-spin"
              />
              <p>Finding the best student deals...</p>
            </div>
          ) : products.length > 0 ? (
            <div className="home-product-grid">
              {products.map((product) => {
                const firstImage = product.images?.[0];

                const image = getImageUrl(
                  product.image || firstImage
                );

                return (
                  <ProductCard
                    key={product._id}
                    product={{
                      ...product,
                      image,
                      category:
                        typeof product.category === "object"
                          ? product.category?.name
                          : product.category,
                    }}
                  />
                );
              })}
            </div>
          ) : (
            <div className="home-products-empty">
              <Package size={32} />
              <h3>No products available yet</h3>
              <p>Be the first to list something in the marketplace.</p>

              <Button
                onClick={() => {
                  window.location.href = "/sell";
                }}
              >
                List an item
                <ArrowRight size={18} />
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* SELL BANNER */}
      <section className="home-sell-section">
        <div className="container">
          <div className="home-sell-banner">
            <div className="sell-banner-content">
              <span className="section-eyebrow">
                GOT SOMETHING TO SELL?
              </span>

              <h2>
                Your unused stuff
                <br />
                could be someone else's treasure.
              </h2>

              <p>
                Turn your old books, gadgets and college essentials
                into something valuable.
              </p>

              <Button
                onClick={() => {
                  window.location.href = "/sell";
                }}
              >
                List an item
                <ArrowRight size={18} />
              </Button>
            </div>

            <div className="sell-banner-visual">
              <img
                src="https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=900"
                alt="Laptop and workspace"
              />

              <div className="sell-floating-note">
                <Sparkles size={18} />
                Give your stuff a new home.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EXCHANGE SECTION */}
      <section className="section-padding home-exchange-section">
        <div className="container">
          <div className="exchange-home-card">
            <div className="exchange-home-icon">
              <Recycle size={35} />
            </div>

            <span className="section-eyebrow">
              MORE THAN JUST BUYING & SELLING
            </span>

            <h2>
              Don't just buy it.
              <br />
              <span>Jugaad it.</span>
            </h2>

            <p>
              Have something you no longer need? Exchange it with
              another student and find something useful in return.
            </p>

            <Button
              onClick={() => {
                window.location.href = "/exchange";
              }}
            >
              Explore Exchange
              <ArrowRight size={18} />
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
