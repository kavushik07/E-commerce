import { useEffect, useMemo, useState } from "react";

import ProductCard from "../components/ProductCard";
import { EmptyState, ErrorState, LoadingState } from "../components/SectionState";
import { useAuth } from "../context/AuthContext";
import { useStore } from "../context/StoreContext";
import { createReview, getCategoryProducts, getProductById, getReviews } from "../services/api";

export default function ProductDetailPage({ productId, navigate }) {
  const { token, isAuthenticated, user } = useAuth();
  const { addToCart, toggleWishlist, wishlist } = useStore();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reviewForm, setReviewForm] = useState({ rating: "5", comment: "" });
  const [reviewStatus, setReviewStatus] = useState("");

  const wishlistSet = useMemo(() => new Set(wishlist.map((item) => item.product_id)), [wishlist]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        setError("");

        const detail = await getProductById(productId);
        setProduct(detail);

        const [reviewPayload, relatedPayload] = await Promise.all([
          getReviews(productId),
          getCategoryProducts(detail.category_id),
        ]);

        setReviews(Array.isArray(reviewPayload) ? reviewPayload : []);
        setRelated(
          Array.isArray(relatedPayload)
            ? relatedPayload.filter((item) => item.id !== detail.id).slice(0, 4)
            : []
        );
      } catch (loadError) {
        setError(loadError.message || "Could not load product details");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [productId]);

  const submitReview = async (event) => {
    event.preventDefault();
    if (!isAuthenticated || !token) {
      setReviewStatus("Please login before posting a review.");
      return;
    }

    try {
      setReviewStatus("Submitting review...");
      await createReview(token, productId, {
        rating: Number(reviewForm.rating),
        comment: reviewForm.comment,
      });
      const payload = await getReviews(productId);
      setReviews(Array.isArray(payload) ? payload : []);
      setReviewForm({ rating: "5", comment: "" });
      setReviewStatus("Review submitted.");
    } catch (submitError) {
      setReviewStatus(submitError.message || "Failed to submit review");
    }
  };

  if (loading) {
    return <LoadingState text="Loading product details..." />;
  }

  if (error || !product) {
    return <ErrorState text={error || "Product not found"} />;
  }

  return (
    <div className="page-stack">
      <section className="product-detail card">
        <div className="product-detail-image-wrap">
          <img src={product.image_url || "https://picsum.photos/seed/product-detail/900/700"} alt={product.name} />
        </div>

        <div className="product-detail-content">
          <button type="button" className="back-link-btn" onClick={() => navigate("/products")}>
            ← Back to products
          </button>
          <h1>{product.name}</h1>
          <p>{product.description}</p>
          <div className="detail-price-row">
            <strong>${Number(product.price).toFixed(2)}</strong>
            <span>{product.stock > 0 ? `${product.stock} available` : "Out of stock"}</span>
          </div>

          <div className="detail-actions">
            <button type="button" onClick={() => addToCart(product.id, 1)} disabled={product.stock <= 0}>
              Add to Cart
            </button>
            <button type="button" className="secondary" onClick={() => toggleWishlist(product.id)}>
              {wishlistSet.has(product.id) ? "Remove Wishlist" : "Save to Wishlist"}
            </button>
          </div>
        </div>
      </section>

      <section className="reviews-layout">
        <article className="card review-list-card">
          <h3>Customer Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? <EmptyState text="No reviews yet." /> : null}
          <div className="review-list">
            {reviews.map((review) => (
              <article key={review.id}>
                <div>
                  <strong>{"★".repeat(review.rating)}</strong>
                  <span> by User #{review.user_id}</span>
                </div>
                <p>{review.comment || "No comment"}</p>
              </article>
            ))}
          </div>
        </article>

        <article className="card review-form-card">
          <h3>Write a Review</h3>
          {!isAuthenticated ? <p>Login required to post a review.</p> : <p>Posting as {user?.full_name}</p>}

          <form onSubmit={submitReview}>
            <label htmlFor="rating">Rating</label>
            <select
              id="rating"
              value={reviewForm.rating}
              onChange={(event) => setReviewForm((state) => ({ ...state, rating: event.target.value }))}
            >
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Good</option>
              <option value="3">3 - Average</option>
              <option value="2">2 - Poor</option>
              <option value="1">1 - Bad</option>
            </select>

            <label htmlFor="comment">Comment</label>
            <textarea
              id="comment"
              rows="5"
              value={reviewForm.comment}
              onChange={(event) => setReviewForm((state) => ({ ...state, comment: event.target.value }))}
              placeholder="Share your experience"
            />

            <button type="submit" disabled={!isAuthenticated}>
              Submit Review
            </button>
            {reviewStatus ? <p className="action-status">{reviewStatus}</p> : null}
          </form>
        </article>
      </section>

      <section className="card related-products-card">
        <header>
          <h3>Related Products</h3>
        </header>
        {related.length === 0 ? (
          <EmptyState text="No related products found." />
        ) : (
          <div className="product-row">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                compact
                wishlisted={wishlistSet.has(item.id)}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                onOpenDetail={(nextProductId) => navigate(`/products/${nextProductId}`)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
