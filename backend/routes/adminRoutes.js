const router = require("express").Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const c = require("../controllers/adminController");

router.use(protect, authorize("admin"));

router.get("/users", c.listUsers);
router.delete("/users/:id", c.deleteUser);

router.get("/organizers/pending", c.pendingOrganizers);
router.put("/organizers/:id/approve", c.approveOrganizer);

router.get("/events", c.listEvents);
router.put("/events/:id/status", c.setEventStatus);
router.delete("/events/:id", c.deleteEvent);

router.get("/analytics", c.analytics);

module.exports = router;
