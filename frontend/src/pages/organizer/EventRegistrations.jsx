import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import { errMsg } from "../../utils/errMsg";
import { formatDate, statusClass } from "../../utils/date";

export default function EventRegistrations() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [regs, setRegs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/organizer/events/${id}/registrations`);
      setEvent(data.data.event);
      setRegs(data.data.registrations);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const setAttended = async (r, attended) => {
    try {
      await api.put(`/organizer/registrations/${r._id}/attend`, { attended });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  if (loading) return <Loader />;
  if (!event) return <div className="alert error">{error || "Event not found"}</div>;

  const attendedCount = regs.filter((r) => r.status === "attended").length;

  return (
    <>
      <Link to="/organizer" className="muted">← Dashboard</Link>
      <h1 style={{ marginTop: 8 }}>{event.title}</h1>
      <p className="muted" style={{ marginBottom: 16 }}>
        {formatDate(event.date)} · {event.registeredCount}/{event.capacity} registered · {attendedCount} attended
      </p>
      {error && <div className="alert error">{error}</div>}

      <div className="card" style={{ overflowX: "auto" }}>
        {regs.length === 0 ? (
          <p className="muted">No registrations yet.</p>
        ) : (
          <table>
            <thead><tr><th>#</th><th>Student</th><th>Email</th><th>Department</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {regs.map((r, i) => (
                <tr key={r._id}>
                  <td>{i + 1}</td>
                  <td>{r.student?.name || "Deleted user"}</td>
                  <td>{r.student?.email}</td>
                  <td>{r.student?.department || "-"}</td>
                  <td><span className={`badge ${statusClass(r.status)}`}>{r.status}</span></td>
                  <td>
                    {r.status === "registered" ? (
                      <button className="btn success sm" onClick={() => setAttended(r, true)}>Mark attended</button>
                    ) : (
                      <button className="btn secondary sm" onClick={() => setAttended(r, false)}>Undo</button>
                    )}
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
