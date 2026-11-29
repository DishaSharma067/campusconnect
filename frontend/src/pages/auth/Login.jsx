import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AuthShell from "../../components/common/AuthShell";
import { errMsg } from "../../utils/errMsg";
import { ROLE_HOME } from "../../utils/constants";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      navigate(ROLE_HOME[user.role] || "/");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell heading="Your next event is one login away." text="Log in to book seats, manage your events, or review what is waiting for approval.">
      <h1>Log in</h1>
      <p className="muted">Welcome back. Enter your details to continue.</p>
      {location.state?.message && <div className="alert success">{location.state.message}</div>}
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={onSubmit}>
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} required />
        <button className="btn block" disabled={loading}>{loading ? "Logging in..." : "Log in"}</button>
      </form>
      <p className="muted" style={{ marginTop: 20 }}>
        New to CampusConnect? <Link to="/register">Create an account</Link>
      </p>
    </AuthShell>
  );
}
