import { useEffect, useMemo, useState } from "react";

import ProductCard from "../components/ProductCard";
import { EmptyState, ErrorState, LoadingState } from "../components/SectionState";
import { useStore } from "../context/StoreContext";
import { getCategories, getCategoryProducts, getProducts, searchProducts } from "../services/api";

function parseQuery(searchString) {
  const params = new URLSearchParams(searchString || "");
  return {
    q: params.get("q") || "",
    category: params.get("category") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
  };
}

function toQueryString(values) {
  const params = new URLSearchParams();
  if (values.q.trim()) {
    params.set("q", values.q.trim());
  }
  if (values.category) {
    params.set("category", values.category);
  }
  if (values.minPrice) {
    params.set("minPrice", values.minPrice);
  }
  if (values.maxPrice) {
    params.set("maxPrice", values.maxPrice);
  }
  return params.toString();
}

export default function ProductsPage({ categories = [], navigate, locationSearch = "" }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [availableCategories, setAvailableCategories] = useState(categories);

  const queryState = useMemo(() => parseQuery(locationSearch), [locationSearch]);
  const [formValues, setFormValues] = useState(queryState);

  useEffect(() => {
    setFormValues(queryState);
  }, [queryState]);

  useEffect(() => {
    if (categories.length > 0) {
      setAvailableCategories(categories);
      return;
    }

    async function loadCategories() {
      try {
        const payload = await getCategories();
        setAvailableCategories(Array.isArray(payload) ? payload : []);
      } catch {
        setAvailableCategories([]);
      }
    }

    loadCategories();
  }, [categories]);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const { q, category, minPrice, maxPrice } = queryState;
        let items = [];

        if (q) {
          const payload = await searchProducts(q);
          items = payload?.results || [];

          if (category) {
            items = items.filter((item) => String(item.category_id) === String(category));
          }

          if (minPrice) {
            items = items.filter((item) => Number(item.price) >= Number(minPrice));
          }

          if (maxPrice) {
            items = items.filter((item) => Number(item.price) <= Number(maxPrice));
          }
        } else if (category && !minPrice && !maxPrice) {
          items = await getCategoryProducts(category);
        } else {
          items = await getProducts({ category, minPrice, maxPrice });
        }

        setProducts(Array.isArray(items) ? items : []);
      } catch (loadError) {
        setError(loadError.message || "Unable to load products");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, [queryState]);

  const categoryNameMap = useMemo(() => {
    const map = {};
    availableCategories.forEach((item) => {
      map[item.id] = item.name;
    });
    return map;
  }, [availableCategories]);

  const wishlistSet = useMemo(() => new Set(wishlist.map((item) => item.product_id)), [wishlist]);

  const applyFilters = (event) => {
    event.preventDefault();
    const nextQuery = toQueryString(formValues);
    navigate(`/products${nextQuery ? `?${nextQuery}` : ""}`);
  };

  const resetFilters = () => {
    const cleared = { q: "", category: "", minPrice: "", maxPrice: "" };
    setFormValues(cleared);
    navigate("/products");
  };

  return (
    <div className="page-stack">
      <section className="products-hero card">
        <h1>Explore Paint Shop Products</h1>
        <p>Filter by category, search by name, and manage wishlist/cart from one place.</p>
      </section>

      <section className="products-layout">
        <aside className="products-filter card">
          <h3>Filter Products</h3>
          <form onSubmit={applyFilters}>
            <label htmlFor="q">Search</label>
            <input
              id="q"
              type="search"
              value={formValues.q}
              onChange={(event) => setFormValues((state) => ({ ...state, q: event.target.value }))}
              placeholder="Search products"
            />

            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={formValues.category}
              onChange={(event) => setFormValues((state) => ({ ...state, category: event.target.value }))}
            >
              <option value="">All categories</option>
              {availableCategories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <label htmlFor="minPrice">Min Price</label>
            <input
              id="minPrice"
              type="number"
              min="0"
              value={formValues.minPrice}
              onChange={(event) => setFormValues((state) => ({ ...state, minPrice: event.target.value }))}
              placeholder="0"
            />

            <label htmlFor="maxPrice">Max Price</label>
            <input
              id="maxPrice"
              type="number"
              min="0"
              value={formValues.maxPrice}
              onChange={(event) => setFormValues((state) => ({ ...state, maxPrice: event.target.value }))}
              placeholder="999"
            />

            <div className="filter-actions">
              <button type="submit">Apply Filters</button>
              <button type="button" className="secondary" onClick={resetFilters}>
                Reset
              </button>
            </div>
          </form>
        </aside>

        <div className="products-results card">
          <header>
            <h3>Products ({products.length})</h3>
            <p>{queryState.q ? `Showing results for "${queryState.q}"` : "Showing all products"}</p>
          </header>

          {loading ? <LoadingState text="Loading products..." /> : null}
          {error ? <ErrorState text={error} /> : null}

          {!loading && !error ? (
            <div className="products-grid">
              {products.length === 0 ? (
                <EmptyState text="No products found for the selected filters." />
              ) : (
                products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categoryName={categoryNameMap[product.category_id] || "Uncategorized"}
                    wishlisted={wishlistSet.has(product.id)}
                    onAddToCart={addToCart}
                    onToggleWishlist={toggleWishlist}
                    onOpenDetail={(productId) => navigate(`/products/${productId}`)}
                  />
                ))
              )}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
