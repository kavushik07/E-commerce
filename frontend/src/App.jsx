import { useCallback, useEffect, useMemo, useState } from "react";

import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";
import { AuthProvider } from "./context/AuthContext";
import { StoreProvider } from "./context/StoreContext";
import AccountPage from "./pages/AccountPage";
import CartPage from "./pages/CartPage";
import ContactPage from "./pages/ContactPage";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import OrdersPage from "./pages/OrdersPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProductsPage from "./pages/ProductsPage";
import RegisterPage from "./pages/RegisterPage";
import WishlistPage from "./pages/WishlistPage";
import { getCategories } from "./services/api";

function getLocationState() {
  return {
    path: window.location.pathname || "/",
    search: window.location.search || "",
  };
}

function normalizePath(pathname) {
  if (!pathname || pathname === "/home") {
    return "/";
  }
  return pathname;
}

function NotFoundPage({ navigate }) {
  return (
    <section className="card not-found">
      <h1>Page not found</h1>
      <p>The requested page does not exist.</p>
      <button type="button" onClick={() => navigate("/")} className="return-home-btn">
        Return Home
      </button>
    </section>
  );
}

function AppShell() {
  const [categories, setCategories] = useState([]);
  const [location, setLocation] = useState(getLocationState);

  useEffect(() => {
    async function loadCategories() {
      try {
        const payload = await getCategories();
        setCategories(Array.isArray(payload) ? payload : []);
      } catch {
        setCategories([]);
      }
    }

    loadCategories();
  }, []);

  useEffect(() => {
    const onPopState = () => setLocation(getLocationState());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to, { replace = false } = {}) => {
    const method = replace ? "replaceState" : "pushState";
    window.history[method]({}, "", to);
    setLocation(getLocationState());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const currentPath = useMemo(() => normalizePath(location.path), [location.path]);

  const page = useMemo(() => {
    const productMatch = currentPath.match(/^\/products\/(\d+)$/);
    if (productMatch) {
      return <ProductDetailPage navigate={navigate} productId={Number(productMatch[1])} />;
    }

    if (currentPath === "/") {
      return <HomePage categories={categories} navigate={navigate} />;
    }
    if (currentPath === "/products") {
      return <ProductsPage categories={categories} navigate={navigate} locationSearch={location.search} />;
    }
    if (currentPath === "/contact") {
      return <ContactPage />;
    }
    if (currentPath === "/login") {
      return <LoginPage navigate={navigate} locationSearch={location.search} />;
    }
    if (currentPath === "/register") {
      return <RegisterPage navigate={navigate} locationSearch={location.search} />;
    }
    if (currentPath === "/cart") {
      return <CartPage navigate={navigate} />;
    }
    if (currentPath === "/wishlist") {
      return <WishlistPage navigate={navigate} />;
    }
    if (currentPath === "/orders") {
      return <OrdersPage navigate={navigate} locationSearch={location.search} />;
    }
    if (currentPath === "/account") {
      return <AccountPage navigate={navigate} />;
    }

    return <NotFoundPage navigate={navigate} />;
  }, [categories, currentPath, location.search, navigate]);

  useEffect(() => {
    if (location.path === "/home") {
      navigate("/", { replace: true });
    }
  }, [location.path, navigate]);

  return (
    <div className="page-shell">
      <div className="paint-orb paint-orb-a" />
      <div className="paint-orb paint-orb-b" />
      <div className="paint-orb paint-orb-c" />

      <main className="layout">
        <SiteHeader categories={categories} currentPath={currentPath} navigate={navigate} />
        {page}
        <SiteFooter navigate={navigate} />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </AuthProvider>
  );
}
