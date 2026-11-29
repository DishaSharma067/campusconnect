const router = require("express").Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { myRegistrations } = require("../controllers/registrationController");

router.get("/my", protect, authorize("student"), myRegistrations);

module.exports = router;
