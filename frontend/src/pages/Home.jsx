import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";
import Icon from "../components/common/Icon";
import EventCard from "../components/event/EventCard";

export default function Home() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    api.get("/events", { params: { limit: 3 } })
      .then((r) => setEvents(r.data.data.events))
      .catch(() => {});
  }, []);

  return (
    <>
      <Navbar />
      <header className="hero-home">
        <div className="hero-grid">
          <div>
            <h1>Find your next campus event and grab a seat.</h1>
            <p className="lead">
              Workshops, fests, talks and tournaments from every club. Book a seat in one tap
              and cancel if your plans change.
            </p>
            <div className="hero-actions">
              <Link to="/events" className="btn accent">Browse events</Link>
              {!user && <Link to="/register" className="btn ghost-light">Create account</Link>}
            </div>
          </div>
          <div className="ticket-stack">
            {events.length > 0 ? (
              events.map((e) => <EventCard key={e._id} event={e} />)
            ) : (
              <div className="hero-empty">
                Upcoming events show up here as soon as organizers publish them.
              </div>
            )}
          </div>
        </div>
      </header>

      <main>
        <div className="wrap section">
          <h2>Who uses CampusConnect</h2>
          <div className="roles">
            <div className="role-panel">
              <span className="role-icon"><Icon name="users" size={22} /></span>
              <h3>Students</h3>
              <p>Browse every approved event, book a seat in one tap, and keep all your registrations in a single list.</p>
            </div>
            <div className="role-panel organizers">
              <span className="role-icon"><Icon name="building" size={22} /></span>
              <h3>Organizers</h3>
              <p>Publish events for your club, watch seats fill up, and mark attendance from the attendee list on the day.</p>
            </div>
            <div className="role-panel admins">
              <span className="role-icon"><Icon name="shield" size={22} /></span>
              <h3>Admins</h3>
              <p>Approve organizers and events before they go live, and track registrations across the whole campus.</p>
            </div>
          </div>
        </div>

        <div className="cta-band">
          <div className="cta-inner">
            <h2>Seats go fast. See what is happening this week.</h2>
            <Link to="/events" className="btn">Browse events</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
