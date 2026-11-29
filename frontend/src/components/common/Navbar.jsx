import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { ROLE_HOME } from "../../utils/constants";
import BrandMark from "./BrandMark";
import Icon from "./Icon";

const LINKS = {
  student: [
    ["/events", "Browse events"],
    ["/student/registrations", "My registrations"],
    ["/profile", "Profile"],
  ],
  organizer: [
    ["/organizer", "Dashboard"],
    ["/organizer/events/new", "New event"],
    ["/events", "Browse events"],
    ["/profile", "Profile"],
  ],
  admin: [
    ["/admin", "Dashboard"],
    ["/admin/events", "Moderate events"],
    ["/admin/organizers", "Organizers"],
    ["/admin/users", "Users"],
  ],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const onLogout = () => {
    close();
    logout();
    navigate("/login");
  };

  const item = (to, label) => (
    <NavLink key={to} to={to} end onClick={close}
      className={({ isActive }) => `link${isActive ? " active" : ""}`}>
      {label}
    </NavLink>
  );

  return (
    <nav className="navbar">
      <div className="inner">
        <Link to={user ? ROLE_HOME[user.role] : "/"} className="brand" onClick={close}>
          <BrandMark />
          CampusConnect
        </Link>
        <button className="nav-toggle" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} size={22} />
        </button>
        <div className={`nav-links${open ? " open" : ""}`}>
          {!user && item("/events", "Browse events")}
          {user && (LINKS[user.role] || []).map(([to, label]) => item(to, label))}
          {user ? (
            <>
              <span className="nav-user">{user.name}</span>
              <button className="btn secondary sm" onClick={onLogout}>Log out</button>
            </>
          ) : (
            <>
              {item("/login", "Log in")}
              <Link to="/register" className="btn accent sm" onClick={close}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
