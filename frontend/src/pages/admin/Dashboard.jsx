import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import { errMsg } from "../../utils/errMsg";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingOrgs, setPendingOrgs] = useState(0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/admin/analytics"), api.get("/admin/organizers/pending")])
      .then(([a, o]) => {
        setStats(a.data.data);
        setPendingOrgs(o.data.data.length);
      })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <>
      <h1>Admin dashboard</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Platform overview</p>
      {error && <div className="alert error">{error}</div>}

      {stats && (
        <div className="grid">
          <div className="card stat"><div className="num">{stats.totalUsers}</div><div className="muted">Users</div></div>
          <div className="card stat"><div className="num">{stats.totalStudents}</div><div className="muted">Students</div></div>
          <div className="card stat"><div className="num">{stats.totalOrganizers}</div><div className="muted">Organizers</div></div>
          <div className="card stat"><div className="num">{stats.totalEvents}</div><div className="muted">Events</div></div>
          <div className="card stat"><div className="num">{stats.upcomingEvents}</div><div className="muted">Upcoming (live)</div></div>
          <div className="card stat"><div className="num">{stats.totalRegistrations}</div><div className="muted">Registrations</div></div>
        </div>
      )}

      {stats?.eventsByStatus.pending > 0 && (
        <div className="alert info">
          {stats.eventsByStatus.pending} event{stats.eventsByStatus.pending > 1 ? "s are" : " is"} waiting for approval.{" "}
          <Link to="/admin/events">Review now</Link>
        </div>
      )}
      {pendingOrgs > 0 && (
        <div className="alert info">
          {pendingOrgs} organizer{pendingOrgs > 1 ? "s are" : " is"} waiting for approval.{" "}
          <Link to="/admin/organizers">Review now</Link>
        </div>
      )}
    </>
  );
}
