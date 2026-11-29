import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoute";
import Layout from "./components/common/Layout";
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import EventList from "./pages/events/EventList";
import EventDetail from "./pages/events/EventDetail";
import MyRegistrations from "./pages/student/MyRegistrations";
import Profile from "./pages/shared/Profile";
import OrganizerDashboard from "./pages/organizer/Dashboard";
import EventForm from "./pages/organizer/EventForm";
import EventRegistrations from "./pages/organizer/EventRegistrations";
import AdminDashboard from "./pages/admin/Dashboard";
import Users from "./pages/admin/Users";
import Organizers from "./pages/admin/Organizers";
import AdminEvents from "./pages/admin/Events";

const guard = (roles, el) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* public pages (login only needed to register for an event) */}
      <Route path="/events" element={<Layout><EventList /></Layout>} />
      <Route path="/events/:id" element={<Layout><EventDetail /></Layout>} />

      <Route path="/profile" element={guard(["student", "organizer"], <Profile />)} />
      <Route path="/student/registrations" element={guard(["student"], <MyRegistrations />)} />

      <Route path="/organizer" element={guard(["organizer"], <OrganizerDashboard />)} />
      <Route path="/organizer/events/new" element={guard(["organizer"], <EventForm />)} />
      <Route path="/organizer/events/:id/edit" element={guard(["organizer"], <EventForm />)} />
      <Route path="/organizer/events/:id/registrations" element={guard(["organizer"], <EventRegistrations />)} />

      <Route path="/admin" element={guard(["admin"], <AdminDashboard />)} />
      <Route path="/admin/events" element={guard(["admin"], <AdminEvents />)} />
      <Route path="/admin/organizers" element={guard(["admin"], <Organizers />)} />
      <Route path="/admin/users" element={guard(["admin"], <Users />)} />
    </Routes>
  );
}
