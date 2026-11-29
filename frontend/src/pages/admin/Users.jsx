import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import { errMsg } from "../../utils/errMsg";

const LIMIT = 10;

export default function Users() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/users", { params: { role: role || undefined, page, limit: LIMIT } });
      setUsers(data.data.users);
      setTotal(data.data.total);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [role, page]);

  useEffect(() => { load(); }, [load]);

  const remove = async (u) => {
    if (!window.confirm(`Delete ${u.name}? Their registrations / events will also be removed.`)) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  return (
    <>
      <h1>Users</h1>
      {error && <div className="alert error">{error}</div>}
      <div className="card" style={{ marginTop: 16 }}>
        <div className="filters" style={{ marginBottom: 12 }}>
          <div>
            <label>Filter by role</label>
            <select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }}>
              <option value="">All</option>
              <option value="student">Students</option>
              <option value="organizer">Organizers</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        </div>
        {loading ? <Loader /> : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td><span className="badge">{u.role}</span></td>
                    <td>{u.role === "organizer" ? <span className={`badge ${u.isApproved ? "good" : "warn"}`}>{u.isApproved ? "approved" : "pending"}</span> : "-"}</td>
                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td>{u.role !== "admin" && <button className="btn danger sm" onClick={() => remove(u)}>Delete</button>}</td>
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
