const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api").replace(/\/$/, "");

async function request(path, { method = "GET", body, token, query } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`);

  if (query && typeof query === "object") {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const headers = {};
  if (!(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(url.toString(), {
    method,
    headers,
    body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
  });

  if (!response.ok) {
    let detail = "Request failed";
    try {
      const errorPayload = await response.json();
      detail = errorPayload.detail || detail;
    } catch {
      // Keep fallback detail when response is not JSON.
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export function getProducts(filters = {}) {
  return request("/products", {
    query: {
      category: filters.category,
      minPrice: filters.minPrice,
      maxPrice: filters.maxPrice,
    },
  });
}

export function getProductById(productId) {
  return request(`/products/${productId}`);
}

export function searchProducts(query) {
  return request("/products/search", { query: { q: query } });
}

export function getCategories() {
  return request("/categories");
}

export function getCategoryProducts(categoryId) {
  return request(`/categories/${categoryId}/products`);
}

export function register(payload) {
  return request("/auth/register", { method: "POST", body: payload });
}

export function login(payload) {
  return request("/auth/login", { method: "POST", body: payload });
}

export function logout(token) {
  return request("/auth/logout", { method: "POST", token });
}

export function getMe(token) {
  return request("/users/me", { token });
}

export function updateMe(token, payload) {
  return request("/users/me", { method: "PUT", token, body: payload });
}

export function getCart(token) {
  return request("/cart", { token });
}

export function addCartItem(token, payload) {
  return request("/cart/items", { method: "POST", token, body: payload });
}

export function updateCartItem(token, itemId, payload) {
  return request(`/cart/items/${itemId}`, { method: "PUT", token, body: payload });
}

export function deleteCartItem(token, itemId) {
  return request(`/cart/items/${itemId}`, { method: "DELETE", token });
}

export function clearCart(token) {
  return request("/cart/clear", { method: "DELETE", token });
}

export function createOrder(token, payload = {}) {
  return request("/orders", { method: "POST", token, body: payload });
}

export function getOrders(token) {
  return request("/orders", { token });
}

export function getOrderById(token, orderId) {
  return request(`/orders/${orderId}`, { token });
}

export function cancelOrder(token, orderId) {
  return request(`/orders/${orderId}/cancel`, { method: "POST", token });
}

export function createPayment(token, payload) {
  return request("/payments", { method: "POST", token, body: payload });
}

export function getPaymentById(token, paymentId) {
  return request(`/payments/${paymentId}`, { token });
}

export function createReview(token, productId, payload) {
  return request(`/products/${productId}/reviews`, { method: "POST", token, body: payload });
}

export function getReviews(productId) {
  return request(`/products/${productId}/reviews`);
}

export function addWishlistItem(token, payload) {
  return request("/wishlist", { method: "POST", token, body: payload });
}

export function getWishlist(token) {
  return request("/wishlist", { token });
}

export function deleteWishlistItem(token, productId) {
  return request(`/wishlist/${productId}`, { method: "DELETE", token });
}

export function createAddress(token, payload) {
  return request("/users/addresses", { method: "POST", token, body: payload });
}

export function getAddresses(token) {
  return request("/users/addresses", { token });
}

export function updateAddress(token, addressId, payload) {
  return request(`/users/addresses/${addressId}`, { method: "PUT", token, body: payload });
}

export function deleteAddress(token, addressId) {
  return request(`/users/addresses/${addressId}`, { method: "DELETE", token });
}
