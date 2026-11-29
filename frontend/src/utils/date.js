export const formatDate = (iso) =>
  new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

export const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

export const dateParts = (iso) => {
  const d = new Date(iso);
  return {
    mon: d.toLocaleDateString([], { month: "short" }),
    day: d.getDate(),
    dow: d.toLocaleDateString([], { weekday: "short" }),
  };
};

export const catClass = (c) => `cat-${String(c || "other").toLowerCase()}`;

// ISO string -> value for <input type="datetime-local">
export const toLocalInput = (iso) => {
  const d = new Date(iso);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

export const statusClass = (s) =>
  s === "approved" || s === "attended" ? "good" : s === "rejected" ? "bad" : "warn";
