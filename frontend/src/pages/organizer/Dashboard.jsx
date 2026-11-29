import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Loader from "../../components/common/Loader";
import { errMsg } from "../../utils/errMsg";
import { formatDate, statusClass } from "../../utils/date";

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const [s, e] = await Promise.all([api.get("/organizer/stats"), api.get("/organizer/events")]);
      setStats(s.data.data);
      setEvents(e.data.data);
      setError("");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}"? All its registrations will be removed.`)) return;
    try {
      await api.delete(`/organizer/events/${ev._id}`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>Hello, {user.name}</h1>
          <p className="muted">Manage your events and attendees.</p>
        </div>
        <Link to="/organizer/events/new" className="btn">+ New event</Link>
      </div>
      {error && <div className="alert error" style={{ marginTop: 16 }}>{error}</div>}

      {stats && (
        <div className="grid" style={{ marginTop: 16 }}>
          <div className="card stat"><div className="num">{stats.totalEvents}</div><div className="muted">Events</div></div>
          <div className="card stat"><div className="num">{stats.approved}</div><div className="muted">Approved</div></div>
          <div className="card stat"><div className="num">{stats.pending}</div><div className="muted">Pending review</div></div>
          <div className="card stat"><div className="num">{stats.totalRegistrations}</div><div className="muted">Registrations</div></div>
          <div className="card stat"><div className="num">{stats.attended}</div><div className="muted">Attended</div></div>
        </div>
      )}

      <div className="card" style={{ overflowX: "auto" }}>
        <h2>My events</h2>
        {events.length === 0 ? (
          <p className="muted">No events yet. Create your first one!</p>
        ) : (
          <table>
            <thead><tr><th>Event</th><th>When</th><th>Status</th><th>Registered</th><th></th></tr></thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev._id}>
                  <td>
                    {ev.title}
                    {ev.status === "rejected" && ev.adminNote && (
                      <div className="muted">Admin note: {ev.adminNote}</div>
                    )}
                  </td>
                  <td>{formatDate(ev.date)}</td>
                  <td><span className={`badge ${statusClass(ev.status)}`}>{ev.status}</span></td>
                  <td>{ev.registeredCount} / {ev.capacity}</td>
                  <td>
                    <div className="row">
                      <Link className="btn secondary sm" to={`/organizer/events/${ev._id}/registrations`}>Attendees</Link>
                      <Link className="btn secondary sm" to={`/organizer/events/${ev._id}/edit`}>Edit</Link>
                      <button className="btn danger sm" onClick={() => remove(ev)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
