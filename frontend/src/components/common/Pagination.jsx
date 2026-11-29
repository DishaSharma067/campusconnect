export default function Pagination({ page, limit, total, onChange }) {
  const pages = Math.max(Math.ceil(total / limit), 1);
  if (pages <= 1) return null;
  return (
    <div className="pager">
      <button className="btn secondary sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button>
      <span className="muted">Page {page} of {pages}</span>
      <button className="btn secondary sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
    </div>
  );
}
