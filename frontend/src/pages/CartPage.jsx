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

export default function CartPage({ navigate }) {
  const { isAuthenticated } = useAuth();
  const { cart, refreshCart, updateCartItemQty, removeCartItem, clearCartItems, checkoutCart } = useStore();

  const [productMap, setProductMap] = useState({});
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

        const [productsPayload] = await Promise.all([getProducts(), refreshCart()]);
        const map = {};
        (productsPayload || []).forEach((product) => {
          map[product.id] = product;
        });
        setProductMap(map);
      } catch (loadError) {
        setError(loadError.message || "Unable to load cart");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [isAuthenticated, refreshCart]);

  const cartItems = cart?.items || [];

  const enrichedItems = useMemo(
    () =>
      cartItems.map((item) => ({
        ...item,
        product: productMap[item.product_id],
      })),
    [cartItems, productMap]
  );

  const updateQty = async (itemId, quantity) => {
    try {
      setStatus("");
      await updateCartItemQty(itemId, quantity);
    } catch (updateError) {
      setStatus(updateError.message || "Unable to update quantity");
    }
  };

  const removeItem = async (itemId) => {
    try {
      setStatus("");
      await removeCartItem(itemId);
    } catch (removeError) {
      setStatus(removeError.message || "Unable to remove item");
    }
  };

  const clearAll = async () => {
    try {
      setStatus("");
      await clearCartItems();
    } catch (clearError) {
      setStatus(clearError.message || "Unable to clear cart");
    }
  };

  const checkout = async () => {
    try {
      setStatus("Placing order...");
      const order = await checkoutCart();
      setStatus("Order created. Redirecting to orders...");
      navigate(`/orders?orderId=${order.id}`);
    } catch (checkoutError) {
      setStatus(checkoutError.message || "Checkout failed");
    }
  };

  if (!isAuthenticated) {
    return <AuthRequiredCard navigate={navigate} message="Login to view and manage your cart." />;
  }

  if (loading) {
    return <LoadingState text="Loading your cart..." />;
  }

  return (
    <div className="page-stack">
      <section className="card cart-page">
        <header>
          <h1>Your Cart</h1>
          <button type="button" className="secondary" onClick={() => navigate("/products")}>Continue Shopping</button>
        </header>

        {error ? <ErrorState text={error} /> : null}
        {status ? <p className="action-status">{status}</p> : null}

        {enrichedItems.length === 0 ? (
          <EmptyState text="Your cart is empty." />
        ) : (
          <div className="cart-items-grid">
            {enrichedItems.map((item) => (
              <article key={item.id} className="cart-item-card">
                <img
                  src={item.product?.image_url || "https://picsum.photos/seed/cart-item/320/320"}
                  alt={item.product?.name || `Product ${item.product_id}`}
                />
                <div>
                  <h3>{item.product?.name || `Product #${item.product_id}`}</h3>
                  <p>{currency(item.unit_price)} each</p>
                  <p>Line total: {currency(Number(item.unit_price) * item.quantity)}</p>
                </div>
                <div className="cart-item-controls">
                  <button type="button" onClick={() => updateQty(item.id, Math.max(1, item.quantity - 1))}>-</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                  <button type="button" className="danger" onClick={() => removeItem(item.id)}>Remove</button>
                </div>
              </article>
            ))}
          </div>
        )}

        <footer>
          <strong>Subtotal: {currency(cart?.subtotal || 0)}</strong>
          <div>
            <button type="button" className="secondary" onClick={clearAll} disabled={enrichedItems.length === 0}>
              Clear Cart
            </button>
            <button type="button" onClick={checkout} disabled={enrichedItems.length === 0}>
              Place Order
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
