import { useMemo, useState } from "react";

import { useAuth } from "../context/AuthContext";

function getRedirectPath(search) {
  const params = new URLSearchParams(search || "");
  return params.get("redirect") || "/";
}

export default function RegisterPage({ navigate, locationSearch = "" }) {
  const { registerUser, isAuthenticated, authLoading, authError, setAuthError } = useAuth();

  const redirectPath = useMemo(() => getRedirectPath(locationSearch), [locationSearch]);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [status, setStatus] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setStatus("");
    setAuthError("");

    if (form.password !== form.confirmPassword) {
      setStatus("Password and confirm password must match.");
      return;
    }

    try {
      await registerUser({
        full_name: form.full_name,
        phone: form.phone,
        email: form.email,
        password: form.password,
      });
      setStatus("Account created. Redirecting...");
      navigate(redirectPath);
    } catch (error) {
      setStatus(error.message || "Registration failed");
    }
  };

  if (isAuthenticated) {
    return (
      <section className="card auth-shell">
        <article className="auth-form-panel">
          <h1>Your account is ready</h1>
          <p>You can now manage profile, addresses and orders.</p>
          <button type="button" onClick={() => navigate("/account")}>Go to Account</button>
        </article>
      </section>
    );
  }

  return (
    <section className="card auth-shell register">
      <article className="auth-marketing-panel">
        <p className="auth-eyebrow">JOIN CHROMORA</p>
        <h2>Create your paint shop account in minutes</h2>
        <ul>
          <li>Get early access to product drops</li>
          <li>Save carts and wishlist across devices</li>
          <li>Checkout faster with saved addresses</li>
        </ul>
      </article>

      <article className="auth-form-panel">
        <h1>Create Account</h1>
        <p>Use valid details to start shopping</p>

        <form onSubmit={submit}>
          <label htmlFor="full_name">Full Name</label>
          <input
            id="full_name"
            type="text"
            value={form.full_name}
            onChange={(event) => setForm((state) => ({ ...state, full_name: event.target.value }))}
            placeholder="John Doe"
            required
          />

          <label htmlFor="phone">Phone</label>
          <input
            id="phone"
            type="tel"
            value={form.phone}
            onChange={(event) => setForm((state) => ({ ...state, phone: event.target.value }))}
            placeholder="+1 212 555 0188"
          />

          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => setForm((state) => ({ ...state, email: event.target.value }))}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={form.password}
            onChange={(event) => setForm((state) => ({ ...state, password: event.target.value }))}
            placeholder="Minimum 8 characters"
            required
          />

          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={(event) => setForm((state) => ({ ...state, confirmPassword: event.target.value }))}
            placeholder="Re-enter password"
            required
          />

          <button type="submit" disabled={authLoading}>
            {authLoading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {status ? <p className="auth-status">{status}</p> : null}
        {authError ? <p className="auth-status error">{authError}</p> : null}

        <p className="auth-switch">
          Already have an account?{" "}
          <a
            href="/login"
            onClick={(event) => {
              event.preventDefault();
              navigate(`/login?redirect=${encodeURIComponent(redirectPath)}`);
            }}
          >
            Log in
          </a>
        </p>
      </article>
    </section>
  );
}
