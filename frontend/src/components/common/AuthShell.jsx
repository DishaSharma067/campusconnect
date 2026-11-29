import { Link } from "react-router-dom";
import BrandMark from "./BrandMark";
import Icon from "./Icon";

export default function AuthShell({ heading, text, children }) {
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Link to="/" className="brand"><BrandMark />CampusConnect</Link>
        <div className="auth-pitch">
          <h2>{heading}</h2>
          <p>{text}</p>
          <ul className="auth-facts">
            <li><span className="dot"><Icon name="users" /></span>Students book seats in one tap</li>
            <li><span className="dot"><Icon name="building" /></span>Organizers track who turns up</li>
            <li><span className="dot"><Icon name="shield" /></span>Admins keep every event genuine</li>
          </ul>
        </div>
        <div />
      </aside>
      <main className="auth-main">
        <div className="auth-card">{children}</div>
      </main>
    </div>
  );
}
