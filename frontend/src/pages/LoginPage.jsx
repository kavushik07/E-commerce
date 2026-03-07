import { useMemo, useState } from "react";

import { useAuth } from "../context/AuthContext";

function getRedirectPath(search) {
  const params = new URLSearchParams(search || "");
  return params.get("redirect") || "/";
}

export default function LoginPage({ navigate, locationSearch = "" }) {
  const { loginUser, isAuthenticated, authLoading, authError, setAuthError } = useAuth();

  const redirectPath = useMemo(() => getRedirectPath(locationSearch), [locationSearch]);
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setStatus("");
    setAuthError("");

    try {
      await loginUser({ email: form.email, password: form.password });
      setStatus("Login successful. Redirecting...");
      navigate(redirectPath);
    } catch (error) {
      setStatus(error.message || "Login failed");
    }
  };

  if (isAuthenticated) {
    return (
      <section className="card auth-shell">
        <article className="auth-form-panel">
          <h1>You are already logged in</h1>
          <p>Continue to your account dashboard.</p>
          <button type="button" onClick={() => navigate("/account")}>Go to Account</button>
        </article>
      </section>
    );
  }

  return (
    <section className="card auth-shell">
      <article className="auth-marketing-panel">
        <p className="auth-eyebrow">WELCOME BACK</p>
        <h2>Log in to access your cart, wishlist and orders</h2>
        <ul>
          <li>Track every order from your dashboard</li>
          <li>Save products to wishlist and compare later</li>
          <li>Manage shipping addresses in one place</li>
        </ul>
      </article>

      <article className="auth-form-panel">
        <h1>Log In</h1>
        <p>Use your account credentials</p>

        <form onSubmit={submit}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={form.email}
            onChange={(event) => setForm((state) => ({ ...state, email: event.target.value }))}
            placeholder="demo@chromora.com"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={form.password}
            onChange={(event) => setForm((state) => ({ ...state, password: event.target.value }))}
            placeholder="••••••••"
            required
          />

          <button type="submit" disabled={authLoading}>
            {authLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {status ? <p className="auth-status">{status}</p> : null}
        {authError ? <p className="auth-status error">{authError}</p> : null}

        <p className="auth-switch">
          New here?{" "}
          <a
            href="/register"
            onClick={(event) => {
              event.preventDefault();
              navigate(`/register?redirect=${encodeURIComponent(redirectPath)}`);
            }}
          >
            Create account
          </a>
        </p>
      </article>
    </section>
  );
}
