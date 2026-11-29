import { useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import { errMsg } from "../../utils/errMsg";

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", bio: "", department: "", organization: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/users/profile")
      .then((r) => {
        const d = r.data.data;
        setProfile(d);
        setForm({
          name: d.name || "", phone: d.phone || "", bio: d.bio || "",
          department: d.department || "", organization: d.organization || "",
        });
      })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, []);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const body = { name: form.name, phone: form.phone, bio: form.bio };
      if (profile.role === "student") body.department = form.department;
      if (profile.role === "organizer") body.organization = form.organization;
      await api.put("/users/profile", body);
      setSuccess("Profile updated");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (!profile) return <div className="alert error">{error || "Could not load profile"}</div>;

  return (
    <div style={{ maxWidth: 560 }}>
      <h1>My profile</h1>
      <p className="muted" style={{ marginBottom: 16 }}>{profile.email} · {profile.role}</p>
      <div className="card">
        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}
        <form onSubmit={onSubmit}>
          <label>Name</label>
          <input name="name" value={form.name} onChange={onChange} required />
          <label>Phone</label>
          <input name="phone" value={form.phone} onChange={onChange} />
          {profile.role === "student" && (
            <>
              <label>Department</label>
              <input name="department" value={form.department} onChange={onChange} />
            </>
          )}
          {profile.role === "organizer" && (
            <>
              <label>Club / organization</label>
              <input name="organization" value={form.organization} onChange={onChange} />
            </>
          )}
          <label>Bio</label>
          <textarea name="bio" value={form.bio} onChange={onChange} style={{ minHeight: 90 }} />
          <button className="btn block" disabled={saving}>{saving ? "Saving..." : "Save profile"}</button>
        </form>
      </div>
    </div>
  );
}
