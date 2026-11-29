import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import Loader from "../../components/common/Loader";
import Pagination from "../../components/common/Pagination";
import EventCard from "../../components/event/EventCard";
import { errMsg } from "../../utils/errMsg";
import { CATEGORIES } from "../../utils/constants";

const LIMIT = 9;

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ search: "", category: "" });
  const [applied, setApplied] = useState(filters);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (applied.search) params.search = applied.search;
      if (applied.category) params.category = applied.category;
      const { data } = await api.get("/events", { params });
      setEvents(data.data.events);
      setTotal(data.data.total);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [page, applied]);

  useEffect(() => { load(); }, [load]);

  const onChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const apply = (e) => { e.preventDefault(); setPage(1); setApplied(filters); };

  return (
    <>
      <h1>Upcoming events</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Find something to join this week.</p>

      <form className="card filters" onSubmit={apply}>
        <div><label>Search</label><input name="search" value={filters.search} onChange={onChange} placeholder="Search by title..." /></div>
        <div>
          <label>Category</label>
          <select name="category" value={filters.category} onChange={onChange}>
            <option value="">All</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <button className="btn">Search</button>
      </form>

      {error && <div className="alert error">{error}</div>}
      {loading ? <Loader /> : events.length === 0 ? (
        <div className="card muted">No upcoming events found.</div>
      ) : (
        <div className="event-grid">{events.map((e) => <EventCard key={e._id} event={e} />)}</div>
      )}
      <Pagination page={page} limit={LIMIT} total={total} onChange={setPage} />
    </>
  );
}
