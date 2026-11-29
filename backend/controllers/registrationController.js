const Event = require("../models/Event");
const Registration = require("../models/Registration");

// POST /api/events/:id/register
exports.registerForEvent = async (req, res, next) => {
  try {
    const eventId = req.params.id;

    if (await Registration.findOne({ event: eventId, student: req.user._id })) {
      res.status(400);
      throw new Error("You are already registered for this event");
    }

    // atomic seat reservation: only succeeds if the event is open and not full
    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: "approved",
        date: { $gt: new Date() },
        $expr: { $lt: ["$registeredCount", "$capacity"] },
      },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!event) {
      const e = await Event.findById(eventId);
      if (!e) {
        res.status(404);
        throw new Error("Event not found");
      }
      res.status(400);
      if (e.status !== "approved") throw new Error("This event is not open for registration");
      if (e.date <= new Date()) throw new Error("This event has already started");
      throw new Error("Sorry, this event is full");
    }

    let reg;
    try {
      reg = await Registration.create({ event: eventId, student: req.user._id });
    } catch (err) {
      await Event.updateOne({ _id: eventId }, { $inc: { registeredCount: -1 } }); // roll back the seat
      throw err;
    }

    res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: {
        registrationId: reg._id,
        eventId: event._id,
        status: reg.status,
        spotsLeft: Math.max(event.capacity - event.registeredCount, 0),
      },
    });
  } catch (err) { next(err); }
};

// DELETE /api/events/:id/register
exports.cancelRegistration = async (req, res, next) => {
  try {
    const reg = await Registration.findOne({ event: req.params.id, student: req.user._id }).populate("event", "date");
    if (!reg) {
      res.status(404);
      throw new Error("You are not registered for this event");
    }
    if (reg.status === "attended") {
      res.status(400);
      throw new Error("Attendance is already marked, cannot cancel");
    }
    if (reg.event && reg.event.date <= new Date()) {
      res.status(400);
      throw new Error("This event has already started");
    }
    await reg.deleteOne();
    await Event.updateOne({ _id: req.params.id }, { $inc: { registeredCount: -1 } });
    res.json({ success: true, message: "Registration cancelled", data: { eventId: req.params.id } });
  } catch (err) { next(err); }
};

// GET /api/registrations/my
exports.myRegistrations = async (req, res, next) => {
  try {
    const regs = await Registration.find({ student: req.user._id })
      .populate("event", "title category venue date status")
      .sort({ createdAt: -1 });
    res.json({
      success: true,
      message: "Registrations fetched",
      data: regs.filter((r) => r.event), // skip registrations of deleted events
    });
  } catch (err) { next(err); }
};
