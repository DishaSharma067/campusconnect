import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import { errMsg } from "../../utils/errMsg";
import { formatDate, statusClass } from "../../utils/date";

const LIMIT = 10;

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/events", { params: { status: status || undefined, page, limit: LIMIT } });
      setEvents(data.data.events);
      setTotal(data.data.total);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [status, page]);

  useEffect(() => { load(); }, [load]);

  const setEventStatus = async (ev, newStatus) => {
    let adminNote = "";
    if (newStatus === "rejected") {
      const note = window.prompt("Reason for rejection (shown to the organizer):", "");
      if (note === null) return;
      adminNote = note;
    }
    try {
      await api.put(`/admin/events/${ev._id}/status`, { status: newStatus, adminNote });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const remove = async (ev) => {
    if (!window.confirm(`Delete "${ev.title}" and all its registrations?`)) return;
    try {
      await api.delete(`/admin/events/${ev._id}`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <h1>Moderate events</h1>
      {error && <div className="alert error">{error}</div>}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="filters" style={{ marginBottom: 12 }}>
          <div>
            <label>Status</label>
            <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="">All</option>
            </select>
          </div>
        </div>

        {loading ? <Loader /> : events.length === 0 ? (
          <p className="muted">No events here.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>Event</th><th>Organizer</th><th>When</th><th>Seats</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev._id}>
                    <td>{ev.title}<div className="muted">{ev.category} · {ev.venue}</div></td>
                    <td>{ev.organizer?.organization || ev.organizer?.name || "-"}</td>
                    <td>{formatDate(ev.date)}</td>
                    <td>{ev.registeredCount}/{ev.capacity}</td>
                    <td><span className={`badge ${statusClass(ev.status)}`}>{ev.status}</span></td>
                    <td>
                      <div className="row">
                        {ev.status !== "approved" && <button className="btn success sm" onClick={() => setEventStatus(ev, "approved")}>Approve</button>}
                        {ev.status !== "rejected" && <button className="btn secondary sm" onClick={() => setEventStatus(ev, "rejected")}>Reject</button>}
                        <button className="btn danger sm" onClick={() => remove(ev)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} limit={LIMIT} total={total} onChange={setPage} />
      </div>
    </>
  );
}
