const footerColumns = [
  {
    title: "TOP CATEGORIES",
    links: ["Interior Paint", "Exterior Paint", "Primers", "Wood Finishes", "Spray Paint", "Tools"],
  },
  {
    title: "COMPANY",
    links: ["About Chromora", "Contact", "Career", "Blog", "Sitemap", "Store Locations"],
  },
  {
    title: "HELP CENTER",
    links: ["Customer Service", "Policy", "Terms & Conditions", "Track Order", "FAQs", "Product Support"],
  },
  {
    title: "PARTNER",
    links: ["Become Seller", "Affiliate", "Advertise", "Partnership"],
  },
];

export default function SiteFooter({ navigate }) {
  return (
    <footer className="site-footer card">
      <div className="footer-main">
        <section className="footer-contact">
          <h3>CHROMORA - 1ST NYC PAINT MARKET</h3>
          <p className="hotline">HOTLINE 24/7</p>
          <p className="hotline-value">(025) 3686 25 16</p>
          <p>257 Thatcher Road St, Brooklyn, Manhattan, NY 10092</p>
          <p>contact@chromorapaints.com</p>

          <div className="social-row">
            <span>x</span>
            <span>f</span>
            <span>ig</span>
            <span>yt</span>
            <span>p</span>
          </div>

          <div className="footer-selects">
            <button type="button">USD ▾</button>
            <button type="button">🇺🇸 ENG ▾</button>
          </div>
        </section>

        <section className="footer-links-grid">
          {footerColumns.map((column) => (
            <div key={column.title}>
              <h4>{column.title}</h4>
              <ul>
                {column.links.map((link) => (
                  <li key={link}>
                    <a href="/products" onClick={(event) => { event.preventDefault(); navigate("/products"); }}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      </div>

      <section className="footer-newsletter">
        <h4>
          SUBSCRIBE & GET <span>10% OFF</span> FOR YOUR FIRST ORDER
        </h4>
        <form onSubmit={(event) => event.preventDefault()}>
          <input type="email" placeholder="Enter your email address" aria-label="Email" />
          <button type="submit">SUBSCRIBE</button>
        </form>
        <p>By subscribing, you accept our policy terms.</p>
      </section>

      <section className="footer-bottom">
        <p>
          © 2026 <strong>Chromora Inc.</strong> All rights reserved
        </p>
        <p>PayPal • MasterCard • VISA • Stripe • Klarna</p>
        <a href="/contact" onClick={(event) => { event.preventDefault(); navigate("/contact"); }}>
          Contact Us
        </a>
      </section>
    </footer>
  );
}
