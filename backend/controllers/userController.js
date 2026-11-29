const User = require("../models/User");

// GET /api/users/profile
exports.getProfile = async (req, res, next) => {
  try {
    const { _id, name, email, role, phone, bio, department, organization, isApproved } = req.user;
    res.json({
      success: true,
      message: "Profile fetched",
      data: { id: _id, name, email, role, phone, bio, department, organization, isApproved },
    });
  } catch (err) { next(err); }
};

// PUT /api/users/profile
exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ["name", "phone", "bio"];
    if (req.user.role === "student") allowed.push("department");
    if (req.user.role === "organizer") allowed.push("organization");

    const updates = {};
    allowed.forEach((k) => {
      if (req.body[k] !== undefined) updates[k] = req.body[k];
    });
    if (updates.name !== undefined && !String(updates.name).trim()) {
      res.status(400);
      throw new Error("Name cannot be empty");
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({
      success: true,
      message: "Profile updated",
      data: {
        name: user.name, phone: user.phone, bio: user.bio,
        department: user.department, organization: user.organization,
      },
    });
  } catch (err) { next(err); }
};
