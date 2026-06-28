import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./AdminLogin.css";

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      setError(err.message || "Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div className="eyebrow">Staff access</div>
        <h1>Admin Login</h1>
        <p className="auth-sub">Manage hotels, bookings, and guest communication.</p>

        {error && <div className="field-error auth-error">{error}</div>}

        <div className="field-group">
          <label className="field-label" htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@arriveall.pk" />
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="password">Password</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </div>

        <button className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? <span className="spinner" /> : "Log in"}
        </button>

        <Link to="/" className="auth-back">← Back to ArriveAll</Link>
      </form>
    </div>
  );
}
