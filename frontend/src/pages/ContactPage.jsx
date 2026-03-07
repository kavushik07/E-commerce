import { useState } from "react";

const contactCards = [
  {
    title: "Call us",
    value: "+1 (212) 555-0188",
    desc: "Mon - Sat, 9:00 AM to 8:00 PM",
  },
  {
    title: "Email us",
    value: "hello@chromorapaints.com",
    desc: "We reply within 24 business hours",
  },
  {
    title: "Visit showroom",
    value: "257 Thatcher Rd, Manhattan, NY",
    desc: "Walk-ins are welcome",
  },
];

const faqData = [
  {
    q: "Do you offer custom shades?",
    a: "Yes. Bring your reference color or sample swatch and we will match it with our tinting tools.",
  },
  {
    q: "Can I return opened paint cans?",
    a: "For custom-mixed paints, returns are limited. For standard products, contact us within 30 days.",
  },
  {
    q: "Do you ship nationwide?",
    a: "Yes, we ship across the US with secure packaging and tracked delivery.",
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setFeedback("Thanks! Dummy message saved locally. You can wire this to your backend later.");
    setForm({ fullName: "", email: "", phone: "", subject: "", message: "" });
  };

  return (
    <div className="page-stack">
      <section className="contact-hero card">
        <div>
          <p>CONTACT US</p>
          <h1>We are here to help you choose the perfect paint</h1>
          <span>Talk to our experts, request quote support, or ask project questions.</span>
        </div>
      </section>

      <section className="contact-cards">
        {contactCards.map((item) => (
          <article key={item.title} className="card">
            <h3>{item.title}</h3>
            <strong>{item.value}</strong>
            <p>{item.desc}</p>
          </article>
        ))}
      </section>

      <section className="contact-layout">
        <article className="card contact-form-card">
          <h3>Send us a message</h3>
          <p>Dummy data for now. Update text/fields any time.</p>

          <form onSubmit={handleSubmit}>
            <div className="two-col">
              <label>
                Full Name
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(event) => setForm((state) => ({ ...state, fullName: event.target.value }))}
                  placeholder="John Doe"
                  required
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((state) => ({ ...state, email: event.target.value }))}
                  placeholder="john@email.com"
                  required
                />
              </label>
            </div>

            <div className="two-col">
              <label>
                Phone
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(event) => setForm((state) => ({ ...state, phone: event.target.value }))}
                  placeholder="+1 212 555 0188"
                />
              </label>
              <label>
                Subject
                <input
                  type="text"
                  value={form.subject}
                  onChange={(event) => setForm((state) => ({ ...state, subject: event.target.value }))}
                  placeholder="Need pricing for interior project"
                  required
                />
              </label>
            </div>

            <label>
              Message
              <textarea
                rows="6"
                value={form.message}
                onChange={(event) => setForm((state) => ({ ...state, message: event.target.value }))}
                placeholder="Tell us about your project..."
                required
              />
            </label>

            <button type="submit">Submit Message</button>
            {feedback ? <p className="contact-feedback">{feedback}</p> : null}
          </form>
        </article>

        <aside className="contact-info-side">
          <article className="card map-placeholder">
            <h3>Store Location</h3>
            <p>257 Thatcher Road, Manhattan, NY 10092</p>
            <div className="map-box">Map placeholder</div>
          </article>

          <article className="card faq-card">
            <h3>FAQs</h3>
            {faqData.map((item) => (
              <div key={item.q}>
                <h4>{item.q}</h4>
                <p>{item.a}</p>
              </div>
            ))}
          </article>
        </aside>
      </section>
    </div>
  );
}
