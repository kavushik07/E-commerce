import { useEffect, useMemo, useState } from "react";

import AuthRequiredCard from "../components/AuthRequiredCard";
import { EmptyState, ErrorState, LoadingState } from "../components/SectionState";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { getProducts } from "../services/api";

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));
}

export default function WishlistPage({ navigate }) {
  const { isAuthenticated } = useAuth();
  const { wishlist, refreshWishlist, removeWishlistItem, addToCart } = useStore();

  const [productsMap, setProductsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [productsPayload] = await Promise.all([getProducts(), refreshWishlist()]);
        const map = {};
        (productsPayload || []).forEach((product) => {
          map[product.id] = product;
        });
        setProductsMap(map);
      } catch (loadError) {
        setError(loadError.message || "Unable to load wishlist");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isAuthenticated, refreshWishlist]);

  const items = useMemo(
    () => wishlist.map((item) => ({ ...item, product: productsMap[item.product_id] })),
    [productsMap, wishlist]
  );

  const addItemToCart = async (productId) => {
    try {
      setStatus("");
      await addToCart(productId, 1);
      setStatus("Added to cart");
    } catch (err) {
      setStatus(err.message || "Could not add to cart");
    }
  };

  const removeItem = async (productId) => {
    try {
      setStatus("");
      await removeWishlistItem(productId);
    } catch (err) {
      setStatus(err.message || "Could not remove wishlist item");
    }
  };

  if (!isAuthenticated) {
    return <AuthRequiredCard navigate={navigate} message="Login to access your wishlist." />;
  }

  if (loading) {
    return <LoadingState text="Loading wishlist..." />;
  }

  return (
    <div className="page-stack">
      <section className="card wishlist-page">
        <header>
          <h1>Your Wishlist</h1>
          <button type="button" className="secondary" onClick={() => navigate("/products")}>
            Explore Products
          </button>
        </header>

        {error ? <ErrorState text={error} /> : null}
        {status ? <p className="action-status">{status}</p> : null}

        {items.length === 0 ? (
          <EmptyState text="No wishlist items saved yet." />
        ) : (
          <div className="wishlist-grid">
            {items.map((item) => (
              <article key={item.id} className="wishlist-item-card">
                <img
                  src={item.product?.image_url || "https://picsum.photos/seed/wishlist-item/320/320"}
                  alt={item.product?.name || `Product ${item.product_id}`}
                />
                <div>
                  <h3>{item.product?.name || `Product #${item.product_id}`}</h3>
                  <p>{item.product?.description || "Product details unavailable"}</p>
                  <strong>{currency(item.product?.price || 0)}</strong>
                </div>
                <div className="wishlist-actions">
                  <button type="button" onClick={() => navigate(`/products/${item.product_id}`)}>
                    View
                  </button>
                  <button type="button" onClick={() => addItemToCart(item.product_id)}>
                    Add to Cart
                  </button>
                  <button type="button" className="danger" onClick={() => removeItem(item.product_id)}>
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
