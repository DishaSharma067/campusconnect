exports.escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

exports.pageOpts = (q) => {
  const page = Math.max(parseInt(q.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(q.limit) || 9, 1), 100);
  return { page, limit, skip: (page - 1) * limit };
};

exports.withSpots = (eventDoc) => {
  const e = eventDoc.toObject ? eventDoc.toObject() : eventDoc;
  return { ...e, spotsLeft: Math.max(e.capacity - e.registeredCount, 0) };
};
