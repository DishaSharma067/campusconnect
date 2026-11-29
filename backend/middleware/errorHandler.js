exports.notFound = (req, res) =>
  res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });

exports.errorHandler = (err, req, res, next) => {
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid ID format" });
  }
  if (err.name === "ValidationError") {
    const first = Object.values(err.errors)[0];
    return res.status(400).json({ success: false, message: first ? first.message : "Validation failed" });
  }
  if (err.code === 11000) {
    return res.status(400).json({ success: false, message: "Duplicate value: already exists" });
  }
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : err.status || 500;
  res.status(status).json({ success: false, message: err.message || "Server error" });
};
