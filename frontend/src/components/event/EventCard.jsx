import { Link } from "react-router-dom";
import Icon from "../common/Icon";
import DateBlock from "./DateBlock";
import SeatMeter from "./SeatMeter";
import { catClass, formatTime } from "../../utils/date";

export default function EventCard({ event }) {
  return (
    <Link to={`/events/${event._id}`} className="ticket">
      <DateBlock iso={event.date} />
      <div className="ticket-body">
        <div><span className={`chip ${catClass(event.category)}`}>{event.category}</span></div>
        <h3>{event.title}</h3>
        <div className="meta"><Icon name="clock" />{formatTime(event.date)}</div>
        <div className="meta"><Icon name="pin" />{event.venue}</div>
        {event.organizer?.name && (
          <div className="meta"><Icon name="building" />{event.organizer.organization || event.organizer.name}</div>
        )}
        <div className="ticket-foot">
          <SeatMeter capacity={event.capacity} registeredCount={event.registeredCount} spotsLeft={event.spotsLeft} />
        </div>
      </div>
    </Link>
  );
}
