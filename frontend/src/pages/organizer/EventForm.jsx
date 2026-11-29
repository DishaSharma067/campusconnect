import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import { errMsg } from "../../utils/errMsg";
import { toLocalInput } from "../../utils/date";
import { CATEGORIES } from "../../utils/constants";

const EMPTY = { title: "", description: "", category: "Technical", venue: "", date: "", capacity: 50 };

export default function EventForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    api.get(`/organizer/events/${id}`)
      .then((r) => {
        const e = r.data.data;
        setForm({
          title: e.title, description: e.description, category: e.category,
          venue: e.venue, date: toLocalInput(e.date), capacity: e.capacity,
        });
      })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [editing, id]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    const body = { ...form, capacity: Number(form.capacity), date: new Date(form.date).toISOString() };
    try {
      if (editing) await api.put(`/organizer/events/${id}`, body);
      else await api.post("/organizer/events", body);
      navigate("/organizer");
    } catch (err) {
      setError(errMsg(err));
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div style={{ maxWidth: 600 }}>
      <h1>{editing ? "Edit event" : "Create a new event"}</h1>
      <p className="muted" style={{ marginBottom: 16 }}>
        New events are visible to students after an admin approves them.
      </p>
      <div className="card">
        {error && <div className="alert error">{error}</div>}
        <form onSubmit={onSubmit}>
          <label>Title</label>
          <input name="title" value={form.title} onChange={onChange} required />
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={onChange} required />
          <label>Category</label>
          <select name="category" value={form.category} onChange={onChange}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label>Venue</label>
          <input name="venue" value={form.venue} onChange={onChange} required />
          <label>Date & time</label>
          <input name="date" type="datetime-local" value={form.date} onChange={onChange} required />
          <label>Capacity (seats)</label>
          <input name="capacity" type="number" min="1" value={form.capacity} onChange={onChange} required />
          <div className="row" style={{ marginTop: 16 }}>
            <button className="btn" disabled={saving}>{saving ? "Saving..." : editing ? "Save changes" : "Create event"}</button>
            <button type="button" className="btn secondary" onClick={() => navigate("/organizer")}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
