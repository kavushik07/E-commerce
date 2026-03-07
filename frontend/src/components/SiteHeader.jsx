import { useMemo, useState } from "react";

import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/orders", label: "Orders" },
  { to: "/contact", label: "Contact" },
];

export default function SiteHeader({ categories = [], currentPath = "/", navigate }) {
  const { user, isAuthenticated, logoutUser } = useAuth();
  const { cartCount, wishlistCount } = useStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");

  const categoryOptions = useMemo(
    () => categories.map((category) => ({ value: category.id, label: category.name })),
    [categories]
  );

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("q", search.trim());
    }
    if (selectedCategory) {
      params.set("category", selectedCategory);
    }

    navigate(`/products${params.toString() ? `?${params.toString()}` : ""}`);
    setMenuOpen(false);
  };

  const goTo = (event, targetPath) => {
    event.preventDefault();
    navigate(targetPath);
    setMenuOpen(false);
  };

  const handleLogout = async () => {
    await logoutUser();
    navigate("/");
  };

  return (
    <header className="site-header-wrap">
      <section className="top-strip card">
        <div className="top-strip-left">
          <span className="badge">Hotline 24/7</span>
          <strong>(025) 3886 25 16</strong>
        </div>
        <div className="top-strip-right">
          <span>Sell on Chromora</span>
          <span>Order Tracking</span>
          <span>USD</span>
          <span>ENG</span>
        </div>
      </section>

      <section className="main-nav card">
        <a href="/" className="brand" onClick={(event) => goTo(event, "/")}>
          <div className="brand-mark">◠</div>
          <div>
            <p className="brand-name">CHROMORA</p>
            <p className="brand-sub">Paint Studio</p>
          </div>
        </a>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((state) => !state)}
          aria-label="Toggle menu"
        >
          ☰
        </button>

        <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.to}
              href={item.to}
              className={(item.to === "/products" ? currentPath.startsWith("/products") : currentPath === item.to) ? "nav-active" : ""}
              onClick={(event) => goTo(event, item.to)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button type="button" className="icon-btn" onClick={() => navigate("/wishlist")} aria-label="Wishlist">
            ♥
            <span>{wishlistCount}</span>
          </button>
          <button type="button" className="icon-btn" onClick={() => navigate("/cart")} aria-label="Cart">
            🛒
            <span>{cartCount}</span>
          </button>

          {isAuthenticated ? (
            <div className="account-auth-wrap">
              <button type="button" className="account-btn" onClick={() => navigate("/account")}>
                {user?.full_name || "My Account"}
              </button>
              <button type="button" className="account-btn ghost" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <button type="button" className="account-btn" onClick={() => navigate("/login")}>
              LOG IN / REGISTER
            </button>
          )}
        </div>
      </section>

      <section className="search-strip">
        <form className="search-shell" onSubmit={handleSearchSubmit}>
          <select
            className="category-picker"
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            aria-label="Category"
          >
            <option value="">All Categories</option>
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search colors, finishes, brands..."
            aria-label="Search products"
          />
          <button type="submit" className="search-btn">
            🔍
          </button>
        </form>
        <div className="strip-features">
          <span>FREE SHIPPING OVER $199</span>
          <span>30 DAYS MONEY BACK</span>
          <span>100% SECURE PAYMENT</span>
        </div>
      </section>
    </header>
  );
}
