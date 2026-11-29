const Event = require("../models/Event");
const Registration = require("../models/Registration");

const ownedEvent = async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organizer: req.user._id });
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  return event;
};

const futureDate = (res, value) => {
  const d = new Date(value);
  if (isNaN(d.getTime()) || d <= new Date()) {
    res.status(400);
    throw new Error("Event date must be a valid future date");
  }
  return d;
};

// GET /api/organizer/stats
exports.stats = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).select("status registeredCount");
    const ids = events.map((e) => e._id);
    const attended = await Registration.countDocuments({ event: { $in: ids }, status: "attended" });
    res.json({
      success: true,
      message: "Stats fetched",
      data: {
        totalEvents: events.length,
        pending: events.filter((e) => e.status === "pending").length,
        approved: events.filter((e) => e.status === "approved").length,
        rejected: events.filter((e) => e.status === "rejected").length,
        totalRegistrations: events.reduce((s, e) => s + e.registeredCount, 0),
        attended,
      },
    });
  } catch (err) { next(err); }
};

// GET /api/organizer/events
exports.listMyEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ date: -1 });
    res.json({ success: true, message: "Events fetched", data: events });
  } catch (err) { next(err); }
};

// GET /api/organizer/events/:id
exports.getMyEvent = async (req, res, next) => {
  try {
    const event = await ownedEvent(req, res);
    res.json({ success: true, message: "Event fetched", data: event });
  } catch (err) { next(err); }
};

// POST /api/organizer/events
exports.createEvent = async (req, res, next) => {
  try {
    const { title, description, category, venue, date, capacity } = req.body;
    const when = futureDate(res, date);
    const event = await Event.create({
      title, description, category, venue, date: when, capacity, organizer: req.user._id,
    });
    res.status(201).json({
      success: true,
      message: "Event created and sent for admin approval",
      data: { eventId: event._id, title: event.title, status: event.status },
    });
  } catch (err) { next(err); }
};

// PUT /api/organizer/events/:id
exports.updateEvent = async (req, res, next) => {
  try {
    const event = await ownedEvent(req, res);
    ["title", "description", "category", "venue"].forEach((k) => {
      if (req.body[k] !== undefined) event[k] = req.body[k];
    });
    if (req.body.date !== undefined) event.date = futureDate(res, req.body.date);
    if (req.body.capacity !== undefined) {
      if (Number(req.body.capacity) < event.registeredCount) {
        res.status(400);
        throw new Error(`Capacity cannot be less than current registrations (${event.registeredCount})`);
      }
      event.capacity = req.body.capacity;
    }
    if (event.status === "rejected") {
      event.status = "pending"; // resubmit for review after fixing
      event.adminNote = "";
    }
    await event.save();
    res.json({ success: true, message: "Event updated", data: event });
  } catch (err) { next(err); }
};

// DELETE /api/organizer/events/:id
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await ownedEvent(req, res);
    await Registration.deleteMany({ event: event._id });
    await event.deleteOne();
    res.json({ success: true, message: "Event deleted", data: { id: req.params.id } });
  } catch (err) { next(err); }
};

// GET /api/organizer/events/:id/registrations
exports.eventRegistrations = async (req, res, next) => {
  try {
    const event = await ownedEvent(req, res);
    const registrations = await Registration.find({ event: event._id })
      .populate("student", "name email department")
      .sort({ createdAt: 1 });
    res.json({
      success: true,
      message: "Registrations fetched",
      data: {
        event: {
          _id: event._id, title: event.title, date: event.date,
          capacity: event.capacity, registeredCount: event.registeredCount,
        },
        registrations,
      },
    });
  } catch (err) { next(err); }
};

// PUT /api/organizer/registrations/:id/attend   body: { attended: true|false }
exports.markAttendance = async (req, res, next) => {
  try {
    const reg = await Registration.findById(req.params.id).populate("event", "organizer");
    if (!reg || !reg.event || String(reg.event.organizer) !== String(req.user._id)) {
      res.status(404);
      throw new Error("Registration not found");
    }
    reg.status = req.body.attended === false ? "registered" : "attended";
    await reg.save();
    res.json({
      success: true,
      message: reg.status === "attended" ? "Marked as attended" : "Attendance removed",
      data: { registrationId: reg._id, status: reg.status },
    });
  } catch (err) { next(err); }
};
