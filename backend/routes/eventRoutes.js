const router = require("express").Router();
const { protect, authorize, optionalAuth } = require("../middleware/authMiddleware");
const { listEvents, getEvent } = require("../controllers/eventController");
const { registerForEvent, cancelRegistration } = require("../controllers/registrationController");

router.get("/", listEvents);
router.get("/:id", optionalAuth, getEvent);
router.post("/:id/register", protect, authorize("student"), registerForEvent);
router.delete("/:id/register", protect, authorize("student"), cancelRegistration);

module.exports = router;
