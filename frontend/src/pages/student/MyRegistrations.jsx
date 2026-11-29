import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import { errMsg } from "../../utils/errMsg";
import { formatDate, statusClass } from "../../utils/date";

export default function MyRegistrations() {
  const [regs, setRegs] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/registrations/my");
      setRegs(data.data);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const cancel = async (r) => {
    if (!window.confirm(`Cancel your registration for "${r.event.title}"?`)) return;
    try {
      await api.delete(`/events/${r.event._id}/register`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  if (loading) return <Loader />;

  return (
    <>
      <h1>My registrations</h1>
      {error && <div className="alert error">{error}</div>}
      <div className="card" style={{ marginTop: 16, overflowX: "auto" }}>
        {regs.length === 0 ? (
          <p className="muted">You haven't registered for any event yet. <Link to="/events">Browse events</Link></p>
        ) : (
          <table>
            <thead><tr><th>Event</th><th>When</th><th>Venue</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {regs.map((r) => {
                const upcoming = new Date(r.event.date) > new Date();
                return (
                  <tr key={r._id}>
                    <td><Link to={`/events/${r.event._id}`}>{r.event.title}</Link></td>
                    <td>{formatDate(r.event.date)}</td>
                    <td>{r.event.venue}</td>
                    <td><span className={`badge ${statusClass(r.status)}`}>{r.status}</span></td>
                    <td>
                      {upcoming && r.status === "registered" && (
                        <button className="btn secondary sm" onClick={() => cancel(r)}>Cancel</button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
