import { useEffect, useMemo, useRef, useState } from "react";

import ProductCard from "../components/ProductCard";
import { ErrorState, LoadingState } from "../components/SectionState";
import { useStore } from "../context/StoreContext";
import { getProducts } from "../services/api";

const SIDE_PROMOS = [
  {
    title: "SALE 50%",
    subtitle: "Premium brush and roller bundles",
    className: "promo-a",
  },
  {
    title: "Creative Studio",
    subtitle: "Digital color planning kits",
    className: "promo-b",
  },
  {
    title: "Pro Finish",
    subtitle: "Shop matte collection",
    className: "promo-c",
  },
];

function toCountdown(msLeft) {
  if (msLeft <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  const totalSeconds = Math.floor(msLeft / 1000);
  const days = Math.floor(totalSeconds / (24 * 60 * 60));
  const hours = Math.floor((totalSeconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

export default function HomePage({ categories = [], navigate }) {
  const { addToCart, toggleWishlist, wishlist } = useStore();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const dealDeadlineRef = useRef(Date.now() + (2 * 24 + 9) * 60 * 60 * 1000 + 2 * 60 * 1000 + 4 * 1000);
  const [countdown, setCountdown] = useState(() => toCountdown(dealDeadlineRef.current - Date.now()));

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError("");
        const payload = await getProducts();
        setProducts(Array.isArray(payload) ? payload : []);
      } catch (loadError) {
        setError(loadError.message || "Unable to load products");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(toCountdown(dealDeadlineRef.current - Date.now()));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const wishlistSet = useMemo(() => new Set(wishlist.map((item) => item.product_id)), [wishlist]);
  const dealProduct = products[0];
  const bestSellers = useMemo(() => products.slice(0, 5), [products]);
  const recentlyViewed = useMemo(() => products.slice(-4).reverse(), [products]);

  const categoryList = useMemo(() => {
    const counts = products.reduce((acc, product) => {
      const key = String(product.category_id);
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    return categories.map((category) => ({
      ...category,
      count: counts[String(category.id)] || 0,
    }));
  }, [categories, products]);

  const navigateCategory = (categoryId) => {
    navigate(`/products?category=${categoryId}`);
  };

  return (
    <div className="page-stack">
      <section className="hero-grid">
        <aside className="category-panel card">
          <h2>Category</h2>
          <div className="teal-line" />
          <ul>
            {categoryList.length === 0 ? (
              <li>
                <span className="icon-wrap">🎨</span>
                <span>Loading categories</span>
                <span className="count-chip">0</span>
              </li>
            ) : (
              categoryList.map((category) => (
                <li key={category.id} onClick={() => navigateCategory(category.id)} role="button" tabIndex={0} onKeyDown={(event) => event.key === "Enter" && navigateCategory(category.id)}>
                  <span className="icon-wrap">🧪</span>
                  <span>{category.name}</span>
                  <span className="count-chip">{category.count}</span>
                </li>
              ))
            )}
          </ul>
        </aside>

        <article className="hero-banner card">
          <div className="hero-overlay" />
          <div className="hero-content">
            <p className="eyebrow">SPRING COLOR DROPS</p>
            <h1>Paint your story with bold walls and smooth finishes</h1>
            <p>Get pro-level shades for homes, studios, and commercial spaces.</p>

            <form className="newsletter" onSubmit={(event) => event.preventDefault()}>
              <input type="email" placeholder="Your email address" aria-label="Email" />
              <button type="submit">Subscribe</button>
            </form>
          </div>
          <div className="carousel-dots" aria-hidden="true">
            <span className="dot active" />
            <span className="dot" />
          </div>
        </article>
      </section>

      <section className="deal-zone card">
        <header>
          <h3>DEALS OF THE DAY</h3>
        </header>

        {loading ? <LoadingState text="Loading deal products..." /> : null}
        {error ? <ErrorState text={error} /> : null}

        {!loading && !error && dealProduct ? (
          <div className="deal-zone-grid">
            <article className="deal-main">
              <div className="deal-gallery">
                {products.slice(0, 4).map((item) => (
                  <img key={item.id} src={item.image_url || "https://picsum.photos/seed/mini/100/100"} alt={item.name} />
                ))}
              </div>

              <div className="deal-product-image">
                <img src={dealProduct.image_url || "https://picsum.photos/seed/deal/600/600"} alt={dealProduct.name} />
                <div className="save-badge">SAVE $199.00</div>
              </div>

              <div className="deal-content">
                <p className="rating-note">(12)</p>
                <h4>{dealProduct.name}</h4>
                <div className="price-line">
                  <strong>${Number(dealProduct.price).toFixed(2)}</strong>
                  <span>${(Number(dealProduct.price) + 190).toFixed(2)}</span>
                </div>
                <ul>
                  <li>Rich coverage with smooth, low-splash application.</li>
                  <li>High-durability acrylic formula with fade resistance.</li>
                  <li>Available in matte, satin and eggshell variants.</li>
                </ul>

                <div className="deal-tags">
                  <span>FREE SHIPPING</span>
                  <span>FREE GIFT</span>
                </div>

                <div className="countdown-wrap">
                  <p>
                    HURRY UP!<br />
                    PROMOTION EXPIRES IN
                  </p>
                  <div className="countdown-grid">
                    <div>
                      <strong>{countdown.days}</strong>
                      <small>d</small>
                    </div>
                    <div>
                      <strong>{countdown.hours}</strong>
                      <small>h</small>
                    </div>
                    <div>
                      <strong>{countdown.minutes}</strong>
                      <small>m</small>
                    </div>
                    <div>
                      <strong>{countdown.seconds}</strong>
                      <small>s</small>
                    </div>
                  </div>
                </div>

                <div className="deal-progress">
                  <div />
                </div>
                <p className="sold-note">Sold: 26/75</p>
              </div>
            </article>

            <aside className="deal-side-promos">
              {SIDE_PROMOS.map((promo) => (
                <article key={promo.title} className={`side-promo ${promo.className}`}>
                  <h4>{promo.title}</h4>
                  <p>{promo.subtitle}</p>
                </article>
              ))}
            </aside>
          </div>
        ) : null}
      </section>

      <section className="preorder-banner card">
        <div>
          <p>PRE ORDER</p>
          <h3>Be the first to own our premium weather-proof collection</h3>
          <span>From $399</span>
        </div>
        <button type="button" onClick={() => navigate("/products")}>Discover Now</button>
      </section>

      <section className="best-seller card">
        <header>
          <div className="tab-row">
            <button type="button" className="active">
              BEST SELLER
            </button>
            <button type="button">NEW IN</button>
            <button type="button">POPULAR</button>
          </div>
          <a
            href="/products"
            onClick={(event) => {
              event.preventDefault();
              navigate("/products");
            }}
          >
            View All
          </a>
        </header>

        {loading ? <LoadingState text="Loading best sellers..." /> : null}
        {error ? <ErrorState text={error} /> : null}

        {!loading && !error ? (
          <div className="product-row">
            {bestSellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                compact
                wishlisted={wishlistSet.has(product.id)}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                onOpenDetail={(productId) => navigate(`/products/${productId}`)}
              />
            ))}
          </div>
        ) : null}
      </section>

      <section className="dual-promos">
        <article className="dual-promo-card card left">
          <h4>MASSAGE CHAIR LUXURY</h4>
          <p>Fuka Relax Full Body Massage Chair</p>
          <button type="button" onClick={() => navigate("/products")}>Shop Now</button>
        </article>
        <article className="dual-promo-card card right">
          <h4>Download our app</h4>
          <p>Enter your phone number and receive your install link.</p>
          <form onSubmit={(event) => event.preventDefault()}>
            <input type="tel" placeholder="(+xx) xxx..." aria-label="Phone" />
            <button type="submit">SEND LINK</button>
          </form>
        </article>
      </section>

      <section className="recently-viewed card">
        <header>
          <h3>YOUR RECENTLY VIEWED</h3>
          <a
            href="/products"
            onClick={(event) => {
              event.preventDefault();
              navigate("/products");
            }}
          >
            View All
          </a>
        </header>
        {loading ? <LoadingState text="Loading recent items..." /> : null}
        {error ? <ErrorState text={error} /> : null}

        {!loading && !error ? (
          <div className="product-row">
            {recentlyViewed.map((product) => (
              <ProductCard
                key={`recent-${product.id}`}
                product={product}
                compact
                wishlisted={wishlistSet.has(product.id)}
                onAddToCart={addToCart}
                onToggleWishlist={toggleWishlist}
                onOpenDetail={(productId) => navigate(`/products/${productId}`)}
              />
            ))}
          </div>
        ) : null}
      </section>

      <section className="brand-story card">
        <h3>Chromora - #1 Online Marketplace for Premium Paints</h3>
        <p>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla vitae posuere mi. Quisque iaculis dignissim
          scelerisque. Morbi condimentum sagittis leo vitae tempor. Suspendisse in dolor odio. Sed aliquet ac lacus ut
          luctus. Fusce mattis sollicitudin sem.
        </p>
        <p>
          Morbi pharetra sem mauris, nec aliquet ipsum vestibulum suscipit. Curabitur non euismod dui. Proin eget justo
          eu erat luctus placerat. Nam rhoncus ipsum ac enim faucibus, at consequat ante maximus.
        </p>
      </section>
    </div>
  );
}
