export default function SeatMeter({ capacity, registeredCount, spotsLeft }) {
  const pct = capacity ? Math.min(100, Math.round((registeredCount / capacity) * 100)) : 0;
  const low = spotsLeft > 0 && spotsLeft / capacity <= 0.2;
  const state = spotsLeft === 0 ? "full" : low ? "low" : "";
  return (
    <div>
      <div className={`meter ${state}`} role="progressbar" aria-valuemin={0} aria-valuemax={capacity}
        aria-valuenow={registeredCount} aria-label="Seats taken">
        <span style={{ width: `${pct}%` }} />
      </div>
      <div className="seat-label">
        {spotsLeft === 0 ? "This event is full" : `${spotsLeft} of ${capacity} seats left`}
      </div>
    </div>
  );
}
