import { useMemo, useState } from "react";

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(Number(value || 0));
}

export default function ProductCard({
  product,
  categoryName,
  compact = false,
  wishlisted = false,
  onAddToCart,
  onToggleWishlist,
  onOpenDetail,
}) {
  const [status, setStatus] = useState("");
  const [isWorking, setIsWorking] = useState(false);

  const stockText = useMemo(() => {
    if (product.stock <= 0) {
      return "Out of stock";
    }
    if (product.stock < 10) {
      return `Only ${product.stock} left`;
    }
    return "In stock";
  }, [product.stock]);

  const handleAddToCart = async () => {
    if (!onAddToCart) {
      return;
    }

    try {
      setIsWorking(true);
      await onAddToCart(product.id, 1);
      setStatus("Added to cart");
    } catch (error) {
      setStatus(error.message || "Failed to add to cart");
    } finally {
      setIsWorking(false);
    }
  };

  const handleWishlist = async () => {
    if (!onToggleWishlist) {
      return;
    }

    try {
      setIsWorking(true);
      const nowWishlisted = await onToggleWishlist(product.id);
      setStatus(nowWishlisted ? "Saved to wishlist" : "Removed from wishlist");
    } catch (error) {
      setStatus(error.message || "Wishlist update failed");
    } finally {
      setIsWorking(false);
    }
  };

  const openDetail = () => {
    if (onOpenDetail) {
      onOpenDetail(product.id);
    }
  };

  return (
    <article className={`product-card ${compact ? "compact" : ""}`}>
      <div className="product-image-wrap" onClick={openDetail} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && openDetail()}>
        <img src={product.image_url || "https://picsum.photos/seed/paint-product/500/500"} alt={product.name} />
      </div>

      <div className="product-meta">
        <p className="product-category">{categoryName || `Category #${product.category_id}`}</p>
        <h4>{product.name}</h4>
        {!compact ? <p className="product-desc">{product.description}</p> : null}

        <div className="product-price-row">
          <strong>{currency(product.price)}</strong>
          <span className={product.stock > 0 ? "instock" : "outstock"}>{stockText}</span>
        </div>

        <div className="product-actions-row">
          <button type="button" className="ghost" onClick={openDetail}>
            View
          </button>
          <button type="button" onClick={handleAddToCart} disabled={isWorking || product.stock <= 0}>
            Add
          </button>
          <button
            type="button"
            className={`iconish ${wishlisted ? "active" : ""}`}
            onClick={handleWishlist}
            disabled={isWorking}
            aria-label="Toggle wishlist"
          >
            ♥
          </button>
        </div>

        {status ? <p className="action-status">{status}</p> : null}
      </div>
    </article>
  );
}
