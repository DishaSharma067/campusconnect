const User = require("../models/User");
const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { pageOpts } = require("../utils/helpers");

// GET /api/admin/users?role=&page=&limit=
exports.listUsers = async (req, res, next) => {
  try {
    const { page, limit, skip } = pageOpts({ ...req.query, limit: req.query.limit || 10 });
    const filter = {};
    if (["student", "organizer", "admin"].includes(req.query.role)) filter.role = req.query.role;
    const [users, total] = await Promise.all([
      User.find(filter).select("name email role isApproved organization createdAt").sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, message: "Users fetched", data: { users, total, page, limit } });
  } catch (err) { next(err); }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    if (String(req.params.id) === String(req.user._id)) {
      res.status(400);
      throw new Error("You cannot delete your own account");
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }
    if (user.role === "admin") {
      res.status(403);
      throw new Error("Admin accounts cannot be deleted here");
    }

    if (user.role === "student") {
      const regs = await Registration.find({ student: user._id });
      for (const r of regs) await Event.updateOne({ _id: r.event }, { $inc: { registeredCount: -1 } });
      await Registration.deleteMany({ student: user._id });
    } else if (user.role === "organizer") {
      const events = await Event.find({ organizer: user._id }).select("_id");
      const ids = events.map((e) => e._id);
      await Registration.deleteMany({ event: { $in: ids } });
      await Event.deleteMany({ organizer: user._id });
    }
    await user.deleteOne();
    res.json({ success: true, message: "User deleted", data: { id: req.params.id } });
  } catch (err) { next(err); }
};

// GET /api/admin/organizers/pending
exports.pendingOrganizers = async (req, res, next) => {
  try {
    const list = await User.find({ role: "organizer", isApproved: false }).select("name email organization createdAt");
    res.json({ success: true, message: "Pending organizers fetched", data: list });
  } catch (err) { next(err); }
};

// PUT /api/admin/organizers/:id/approve   body: { isApproved: true|false }
exports.approveOrganizer = async (req, res, next) => {
  try {
    if (typeof req.body.isApproved !== "boolean") {
      res.status(400);
      throw new Error("isApproved must be true or false");
    }
    const org = await User.findOne({ _id: req.params.id, role: "organizer" });
    if (!org) {
      res.status(404);
      throw new Error("Organizer not found");
    }
    org.isApproved = req.body.isApproved;
    await org.save();
    res.json({
      success: true,
      message: org.isApproved ? "Organizer approved" : "Organizer access revoked",
      data: { organizerId: org._id, isApproved: org.isApproved },
    });
  } catch (err) { next(err); }
};

// GET /api/admin/events?status=pending&page=&limit=
exports.listEvents = async (req, res, next) => {
  try {
    const { page, limit, skip } = pageOpts({ ...req.query, limit: req.query.limit || 10 });
    const filter = {};
    if (["pending", "approved", "rejected"].includes(req.query.status)) filter.status = req.query.status;
    const [events, total] = await Promise.all([
      Event.find(filter).populate("organizer", "name organization").sort({ createdAt: -1 }).skip(skip).limit(limit),
      Event.countDocuments(filter),
    ]);
    res.json({ success: true, message: "Events fetched", data: { events, total, page, limit } });
  } catch (err) { next(err); }
};

// PUT /api/admin/events/:id/status   body: { status: "approved"|"rejected", adminNote? }
exports.setEventStatus = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    if (!["approved", "rejected"].includes(status)) {
      res.status(400);
      throw new Error("status must be approved or rejected");
    }
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error("Event not found");
    }
    event.status = status;
    event.adminNote = status === "rejected" ? adminNote || "" : "";
    await event.save();
    res.json({
      success: true,
      message: `Event ${status}`,
      data: { eventId: event._id, status: event.status },
    });
  } catch (err) { next(err); }
};

// DELETE /api/admin/events/:id
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      res.status(404);
      throw new Error("Event not found");
    }
    await Registration.deleteMany({ event: event._id });
    await event.deleteOne();
    res.json({ success: true, message: "Event deleted", data: { id: req.params.id } });
  } catch (err) { next(err); }
};

// GET /api/admin/analytics
exports.analytics = async (req, res, next) => {
  try {
    const [totalUsers, totalStudents, totalOrganizers, byStatus, totalRegistrations, upcoming] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "organizer" }),
      Event.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Registration.countDocuments(),
      Event.countDocuments({ status: "approved", date: { $gt: new Date() } }),
    ]);
    const eventsByStatus = { pending: 0, approved: 0, rejected: 0 };
    byStatus.forEach((s) => { eventsByStatus[s._id] = s.count; });
    res.json({
      success: true,
      message: "Analytics fetched",
      data: {
        totalUsers, totalStudents, totalOrganizers,
        totalEvents: eventsByStatus.pending + eventsByStatus.approved + eventsByStatus.rejected,
        eventsByStatus,
        upcomingEvents: upcoming,
        totalRegistrations,
      },
    });
  } catch (err) { next(err); }
};
