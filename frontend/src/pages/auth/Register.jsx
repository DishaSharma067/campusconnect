import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import AuthShell from "../../components/common/AuthShell";
import { errMsg } from "../../utils/errMsg";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student", organization: "", department: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/register", form);
      const message =
        form.role === "organizer"
          ? "Account created. An admin must approve your organizer account before you can create events."
          : "Account created. Log in to start booking seats.";
      navigate("/login", { state: { message } });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell heading="Join the people making campus busy." text="Create a free account to book seats, or sign up as an organizer to run events for your club.">
      <h1>Create your account</h1>
      <p className="muted">It takes less than a minute.</p>
      {error && <div className="alert error">{error}</div>}
      <form onSubmit={onSubmit}>
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" autoComplete="name" value={form.name} onChange={onChange} required />
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} required />
        <label htmlFor="password">Password (at least 6 characters)</label>
        <input id="password" name="password" type="password" minLength={6} autoComplete="new-password" value={form.password} onChange={onChange} required />
        <label htmlFor="role">I am a</label>
        <select id="role" name="role" value={form.role} onChange={onChange}>
          <option value="student">Student</option>
          <option value="organizer">Event organizer (club or society)</option>
        </select>
        {form.role === "organizer" ? (
          <>
            <label htmlFor="organization">Club or organization name</label>
            <input id="organization" name="organization" value={form.organization} onChange={onChange} required />
          </>
        ) : (
          <>
            <label htmlFor="department">Department (optional)</label>
            <input id="department" name="department" value={form.department} onChange={onChange} />
          </>
        )}
        <button className="btn block" disabled={loading}>{loading ? "Creating account..." : "Create account"}</button>
      </form>
      <p className="muted" style={{ marginTop: 20 }}>
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  );
}
