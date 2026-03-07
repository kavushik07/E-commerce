import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import {
  addCartItem,
  addWishlistItem,
  clearCart,
  createAddress,
  createOrder,
  createPayment,
  deleteAddress,
  deleteCartItem,
  deleteWishlistItem,
  getAddresses,
  getCart,
  getOrderById,
  getOrders,
  getPaymentById,
  getWishlist,
  updateAddress,
  updateCartItem,
  cancelOrder,
} from "../services/api";
import { useAuth } from "./AuthContext";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const { token, isAuthenticated } = useAuth();

  const [cart, setCart] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [storeLoading, setStoreLoading] = useState(false);

  const resetStore = useCallback(() => {
    setCart(null);
    setWishlist([]);
    setOrders([]);
    setAddresses([]);
  }, []);

  const requireToken = useCallback(() => {
    if (!token) {
      throw new Error("Please login first");
    }
    return token;
  }, [token]);

  const refreshCart = useCallback(async () => {
    if (!token) {
      setCart(null);
      return null;
    }
    const payload = await getCart(token);
    setCart(payload);
    return payload;
  }, [token]);

  const refreshWishlist = useCallback(async () => {
    if (!token) {
      setWishlist([]);
      return [];
    }
    const payload = await getWishlist(token);
    setWishlist(Array.isArray(payload) ? payload : []);
    return payload;
  }, [token]);

  const refreshOrders = useCallback(async () => {
    if (!token) {
      setOrders([]);
      return [];
    }
    const payload = await getOrders(token);
    setOrders(Array.isArray(payload) ? payload : []);
    return payload;
  }, [token]);

  const refreshAddresses = useCallback(async () => {
    if (!token) {
      setAddresses([]);
      return [];
    }
    const payload = await getAddresses(token);
    setAddresses(Array.isArray(payload) ? payload : []);
    return payload;
  }, [token]);

  useEffect(() => {
    if (!isAuthenticated) {
      resetStore();
      return;
    }

    setStoreLoading(true);
    Promise.allSettled([refreshCart(), refreshWishlist(), refreshOrders(), refreshAddresses()]).finally(() => {
      setStoreLoading(false);
    });
  }, [isAuthenticated, refreshAddresses, refreshCart, refreshOrders, refreshWishlist, resetStore]);

  const addToCart = useCallback(
    async (productId, quantity = 1) => {
      const activeToken = requireToken();
      const payload = await addCartItem(activeToken, {
        product_id: productId,
        quantity,
      });
      setCart(payload);
      return payload;
    },
    [requireToken]
  );

  const updateCartItemQty = useCallback(
    async (itemId, quantity) => {
      const activeToken = requireToken();
      const payload = await updateCartItem(activeToken, itemId, { quantity });
      setCart(payload);
      return payload;
    },
    [requireToken]
  );

  const removeCartItem = useCallback(
    async (itemId) => {
      const activeToken = requireToken();
      await deleteCartItem(activeToken, itemId);
      return refreshCart();
    },
    [refreshCart, requireToken]
  );

  const clearCartItems = useCallback(async () => {
    const activeToken = requireToken();
    await clearCart(activeToken);
    return refreshCart();
  }, [refreshCart, requireToken]);

  const checkoutCart = useCallback(async () => {
    const activeToken = requireToken();
    const order = await createOrder(activeToken, {});
    await Promise.all([refreshCart(), refreshOrders()]);
    return order;
  }, [refreshCart, refreshOrders, requireToken]);

  const toggleWishlist = useCallback(
    async (productId) => {
      const activeToken = requireToken();
      const exists = wishlist.some((item) => item.product_id === productId);

      if (exists) {
        await deleteWishlistItem(activeToken, productId);
      } else {
        await addWishlistItem(activeToken, { product_id: productId });
      }

      await refreshWishlist();
      return !exists;
    },
    [refreshWishlist, requireToken, wishlist]
  );

  const removeWishlistItem = useCallback(
    async (productId) => {
      const activeToken = requireToken();
      await deleteWishlistItem(activeToken, productId);
      return refreshWishlist();
    },
    [refreshWishlist, requireToken]
  );

  const fetchOrderDetails = useCallback(
    async (orderId) => {
      const activeToken = requireToken();
      const order = await getOrderById(activeToken, orderId);
      setOrders((prev) => {
        const found = prev.some((item) => item.id === order.id);
        if (found) {
          return prev.map((item) => (item.id === order.id ? order : item));
        }
        return [order, ...prev];
      });
      return order;
    },
    [requireToken]
  );

  const cancelUserOrder = useCallback(
    async (orderId) => {
      const activeToken = requireToken();
      await cancelOrder(activeToken, orderId);
      return refreshOrders();
    },
    [refreshOrders, requireToken]
  );

  const payForOrder = useCallback(
    async (orderId, provider = "mock-gateway") => {
      const activeToken = requireToken();
      const created = await createPayment(activeToken, { order_id: orderId, provider });
      return getPaymentById(activeToken, created.id);
    },
    [requireToken]
  );

  const addAddress = useCallback(
    async (payload) => {
      const activeToken = requireToken();
      await createAddress(activeToken, payload);
      return refreshAddresses();
    },
    [refreshAddresses, requireToken]
  );

  const editAddress = useCallback(
    async (addressId, payload) => {
      const activeToken = requireToken();
      await updateAddress(activeToken, addressId, payload);
      return refreshAddresses();
    },
    [refreshAddresses, requireToken]
  );

  const removeAddress = useCallback(
    async (addressId) => {
      const activeToken = requireToken();
      await deleteAddress(activeToken, addressId);
      return refreshAddresses();
    },
    [refreshAddresses, requireToken]
  );

  const cartCount = useMemo(
    () => (cart?.items || []).reduce((count, item) => count + item.quantity, 0),
    [cart]
  );

  const wishlistCount = wishlist.length;

  const value = useMemo(
    () => ({
      cart,
      cartCount,
      wishlist,
      wishlistCount,
      orders,
      addresses,
      storeLoading,
      refreshCart,
      refreshWishlist,
      refreshOrders,
      refreshAddresses,
      addToCart,
      updateCartItemQty,
      removeCartItem,
      clearCartItems,
      checkoutCart,
      toggleWishlist,
      removeWishlistItem,
      fetchOrderDetails,
      cancelUserOrder,
      payForOrder,
      addAddress,
      editAddress,
      removeAddress,
    }),
    [
      addAddress,
      addToCart,
      addresses,
      cancelUserOrder,
      cart,
      cartCount,
      checkoutCart,
      clearCartItems,
      editAddress,
      fetchOrderDetails,
      orders,
      payForOrder,
      refreshAddresses,
      refreshCart,
      refreshOrders,
      refreshWishlist,
      removeAddress,
      removeCartItem,
      removeWishlistItem,
      storeLoading,
      toggleWishlist,
      updateCartItemQty,
      wishlist,
      wishlistCount,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error("useStore must be used within StoreProvider");
  }
  return context;
}
