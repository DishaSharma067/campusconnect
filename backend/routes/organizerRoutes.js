const router = require("express").Router();
const { body } = require("express-validator");
const validate = require("../middleware/validate");
const { protect, authorize } = require("../middleware/authMiddleware");
const { CATEGORIES } = require("../utils/constants");
const c = require("../controllers/organizerController");

router.use(protect, authorize("organizer")); // also blocks unapproved organizers

const rules = (optional) => {
  const wrap = (chain) => (optional ? chain.optional() : chain);
  return [
    wrap(body("title").trim().notEmpty().withMessage("Title is required")),
    wrap(body("description").trim().notEmpty().withMessage("Description is required")),
    wrap(body("category").isIn(CATEGORIES).withMessage(`category must be one of: ${CATEGORIES.join(", ")}`)),
    wrap(body("venue").trim().notEmpty().withMessage("Venue is required")),
    wrap(body("date").isISO8601().withMessage("date must be a valid date")),
    wrap(body("capacity").isInt({ min: 1 }).withMessage("capacity must be a whole number of at least 1")),
  ];
};

router.get("/stats", c.stats);
router.get("/events", c.listMyEvents);
router.post("/events", rules(false), validate, c.createEvent);
router.get("/events/:id", c.getMyEvent);
router.put("/events/:id", rules(true), validate, c.updateEvent);
router.delete("/events/:id", c.deleteEvent);
router.get("/events/:id/registrations", c.eventRegistrations);
router.put("/registrations/:id/attend", c.markAttendance);

module.exports = router;
