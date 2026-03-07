export default function AuthRequiredCard({ navigate, message = "Please login to continue." }) {
  return (
    <section className="card auth-required-card">
      <h2>Authentication Required</h2>
      <p>{message}</p>
      <div>
        <button type="button" onClick={() => navigate("/login")}>Log In</button>
        <button type="button" className="secondary" onClick={() => navigate("/register")}>Register</button>
      </div>
    </section>
  );
}
