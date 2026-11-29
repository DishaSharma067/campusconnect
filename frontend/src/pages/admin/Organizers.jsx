import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import { errMsg } from "../../utils/errMsg";

export default function Organizers() {
  const [list, setList] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get("/admin/users", { params: { role: "organizer", limit: 100 } });
      setList(data.data.users);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const setApproval = async (o, isApproved) => {
    try {
      await api.put(`/admin/organizers/${o._id}/approve`, { isApproved });
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  if (loading) return <Loader />;

  const pending = list.filter((o) => !o.isApproved);
  const approved = list.filter((o) => o.isApproved);

  const renderTable = (rows, label, value, cls) => (
    <table>
      <thead><tr><th>Name</th><th>Club / organization</th><th>Email</th><th></th></tr></thead>
      <tbody>
        {rows.map((o) => (
          <tr key={o._id}>
            <td>{o.name}</td>
            <td>{o.organization || "-"}</td>
            <td>{o.email}</td>
            <td><button className={`btn sm ${cls}`} onClick={() => setApproval(o, value)}>{label}</button></td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <>
      <h1>Organizers</h1>
      {error && <div className="alert error">{error}</div>}
      <div className="card" style={{ marginTop: 16, overflowX: "auto" }}>
        <h2>Pending approval ({pending.length})</h2>
        {pending.length === 0 ? <p className="muted">No organizers waiting.</p> : renderTable(pending, "Approve", true, "success")}
      </div>
      <div className="card" style={{ overflowX: "auto" }}>
        <h2>Approved organizers ({approved.length})</h2>
        {approved.length === 0 ? <p className="muted">None yet.</p> : renderTable(approved, "Revoke", false, "danger")}
      </div>
    </>
  );
}
