const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { CATEGORIES } = require("../utils/constants");
const { escapeRegex, pageOpts, withSpots } = require("../utils/helpers");

// GET /api/events?search=&category=&page=&limit=   (public: approved + upcoming only)
exports.listEvents = async (req, res, next) => {
  try {
    const { page, limit, skip } = pageOpts(req.query);
    const filter = { status: "approved", date: { $gt: new Date() } };
    if (CATEGORIES.includes(req.query.category)) filter.category = req.query.category;
    if (req.query.search) filter.title = { $regex: escapeRegex(String(req.query.search)), $options: "i" };

    const [events, total] = await Promise.all([
      Event.find(filter).populate("organizer", "name organization").sort({ date: 1 }).skip(skip).limit(limit),
      Event.countDocuments(filter),
    ]);
    res.json({
      success: true,
      message: "Events fetched",
      data: { events: events.map(withSpots), total, page, limit },
    });
  } catch (err) { next(err); }
};

// GET /api/events/:id   (public; adds isRegistered when a student is logged in)
exports.getEvent = async (req, res, next) => {
  try {
    const event = await Event.findOne({ _id: req.params.id, status: "approved" }).populate(
      "organizer",
      "name organization"
    );
    if (!event) {
      res.status(404);
      throw new Error("Event not found");
    }
    let isRegistered = false;
    if (req.user && req.user.role === "student") {
      isRegistered = !!(await Registration.exists({ event: event._id, student: req.user._id }));
    }
    res.json({ success: true, message: "Event fetched", data: { event: withSpots(event), isRegistered } });
  } catch (err) { next(err); }
};
