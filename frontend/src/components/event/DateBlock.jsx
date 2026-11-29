import { dateParts } from "../../utils/date";

export default function DateBlock({ iso }) {
  const { mon, day, dow } = dateParts(iso);
  return (
    <div className="ticket-date" aria-hidden="true">
      <span className="mon">{mon}</span>
      <span className="day">{day}</span>
      <span className="dow">{dow}</span>
    </div>
  );
}
