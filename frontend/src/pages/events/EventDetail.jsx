import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Loader from "../../components/common/Loader";
import Icon from "../../components/common/Icon";
import DateBlock from "../../components/event/DateBlock";
import SeatMeter from "../../components/event/SeatMeter";
import { errMsg } from "../../utils/errMsg";
import { catClass, formatDate } from "../../utils/date";

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await api.get(`/events/${id}`);
    setEvent(data.data.event);
    setIsRegistered(data.data.isRegistered);
  }, [id]);

  useEffect(() => {
    load().catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [load]);

  const act = async (fn, okMsg) => {
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await fn();
      setSuccess(okMsg);
      await load();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader />;
  if (!event) return <div className="alert error">{error || "Event not found"}</div>;

  return (
    <>
      <Link to="/events" className="back">Back to all events</Link>

      <div className="ticket lg">
        <DateBlock iso={event.date} />
        <div className="ticket-body">
          <div><span className={`chip ${catClass(event.category)}`}>{event.category}</span></div>
          <h1>{event.title}</h1>
          <div className="meta"><Icon name="calendar" />{formatDate(event.date)}</div>
          <div className="meta"><Icon name="pin" />{event.venue}</div>
          <div className="meta"><Icon name="building" />Organized by {event.organizer?.organization || event.organizer?.name}</div>
        </div>
      </div>

      <div className="detail-grid">
        <div className="card">
          <h2>About this event</h2>
          <p style={{ whiteSpace: "pre-wrap", maxWidth: "70ch" }}>{event.description}</p>
        </div>

        <aside className="aside">
          <div className="card">
            <h2>Reserve a seat</h2>
            <SeatMeter capacity={event.capacity} registeredCount={event.registeredCount} spotsLeft={event.spotsLeft} />

            {error && <div className="alert error">{error}</div>}
            {success && <div className="alert success">{success}</div>}

            <div style={{ marginTop: 18 }}>
              {!user && (
                <>
                  <p className="muted" style={{ marginBottom: 12 }}>Log in with a student account to register.</p>
                  <Link to="/login" className="btn block" style={{ marginTop: 0 }}>Log in to register</Link>
                </>
              )}
              {user?.role === "student" && (isRegistered ? (
                <>
                  <div className="alert success" style={{ marginTop: 0 }}>You have a seat. See you there!</div>
                  <button className="btn secondary block" style={{ marginTop: 8 }} disabled={busy}
                    onClick={() => act(() => api.delete(`/events/${id}/register`), "Registration cancelled")}>
                    Cancel registration
                  </button>
                </>
              ) : (
                <button className="btn block" style={{ marginTop: 0 }} disabled={busy || event.spotsLeft === 0}
                  onClick={() => act(() => api.post(`/events/${id}/register`), "You are registered. See you there!")}>
                  {event.spotsLeft === 0 ? "Event is full" : busy ? "Registering..." : "Register for this event"}
                </button>
              ))}
              {user && user.role !== "student" && (
                <div className="alert info" style={{ marginTop: 0 }}>Only student accounts can register for events.</div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
