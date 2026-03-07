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

function parseHighlightedOrder(search) {
  const params = new URLSearchParams(search || "");
  const orderId = params.get("orderId");
  return orderId ? Number(orderId) : null;
}

export default function OrdersPage({ navigate, locationSearch = "" }) {
  const { isAuthenticated } = useAuth();
  const { orders, refreshOrders, fetchOrderDetails, cancelUserOrder, payForOrder } = useStore();

  const [productsMap, setProductsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [paymentsByOrder, setPaymentsByOrder] = useState({});

  const highlightedOrderId = useMemo(() => parseHighlightedOrder(locationSearch), [locationSearch]);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    async function load() {
      try {
        setLoading(true);
        setError("");

        const [productsPayload] = await Promise.all([getProducts(), refreshOrders()]);
        const map = {};
        (productsPayload || []).forEach((product) => {
          map[product.id] = product;
        });
        setProductsMap(map);

        if (highlightedOrderId) {
          await fetchOrderDetails(highlightedOrderId);
        }
      } catch (loadError) {
        setError(loadError.message || "Unable to load orders");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [fetchOrderDetails, highlightedOrderId, isAuthenticated, refreshOrders]);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    [orders]
  );

  const cancelOrder = async (orderId) => {
    try {
      setStatus("");
      await cancelUserOrder(orderId);
      setStatus("Order cancelled.");
    } catch (err) {
      setStatus(err.message || "Unable to cancel order");
    }
  };

  const payOrder = async (orderId) => {
    try {
      setStatus("Creating payment...");
      const payment = await payForOrder(orderId);
      setPaymentsByOrder((prev) => ({ ...prev, [orderId]: payment }));
      setStatus(`Payment created (${payment.transaction_ref}).`);
    } catch (err) {
      setStatus(err.message || "Payment failed");
    }
  };

  const refreshOrder = async (orderId) => {
    try {
      setStatus("");
      await fetchOrderDetails(orderId);
    } catch (err) {
      setStatus(err.message || "Unable to load order details");
    }
  };

  if (!isAuthenticated) {
    return <AuthRequiredCard navigate={navigate} message="Login to view your orders and payment status." />;
  }

  if (loading) {
    return <LoadingState text="Loading your orders..." />;
  }

  return (
    <div className="page-stack">
      <section className="card orders-page">
        <header>
          <h1>Your Orders</h1>
          <button type="button" className="secondary" onClick={() => navigate("/products")}>Shop More</button>
        </header>

        {error ? <ErrorState text={error} /> : null}
        {status ? <p className="action-status">{status}</p> : null}

        {sortedOrders.length === 0 ? (
          <EmptyState text="No orders found yet." />
        ) : (
          <div className="orders-grid">
            {sortedOrders.map((order) => (
              <article
                key={order.id}
                className={`order-card ${highlightedOrderId === order.id ? "highlighted" : ""}`}
              >
                <div className="order-head">
                  <h3>Order #{order.id}</h3>
                  <span className={`status-chip ${order.status}`}>{order.status}</span>
                </div>

                <p>Placed: {new Date(order.created_at).toLocaleString()}</p>
                <p>Total: {currency(order.total_amount)}</p>

                <div className="order-item-list">
                  {(order.items || []).length === 0 ? (
                    <p>No line items loaded.</p>
                  ) : (
                    order.items.map((item) => (
                      <div key={item.id}>
                        <span>{productsMap[item.product_id]?.name || `Product #${item.product_id}`}</span>
                        <span>
                          {item.quantity} × {currency(item.unit_price)}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="order-actions">
                  <button type="button" onClick={() => refreshOrder(order.id)}>
                    Refresh Details
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => cancelOrder(order.id)}
                    disabled={order.status === "cancelled"}
                  >
                    Cancel
                  </button>
                  <button type="button" onClick={() => payOrder(order.id)}>
                    Pay Now
                  </button>
                </div>

                {paymentsByOrder[order.id] ? (
                  <p className="payment-note">
                    Payment #{paymentsByOrder[order.id].id} • {paymentsByOrder[order.id].provider} • {paymentsByOrder[order.id].status}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
