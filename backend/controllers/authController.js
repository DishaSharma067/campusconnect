const User = require("../models/User");
const generateToken = require("../utils/generateToken");

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, organization, department } = req.body;
    if (await User.findOne({ email: String(email).toLowerCase() })) {
      res.status(400);
      throw new Error("Email already registered");
    }
    const safeRole = role === "organizer" ? "organizer" : "student"; // admin cannot self-register
    const user = await User.create({
      name, email, password,
      role: safeRole,
      isApproved: safeRole !== "organizer",
      organization: safeRole === "organizer" ? organization : undefined,
      department: safeRole === "student" ? department : undefined,
    });
    res.status(201).json({
      success: true,
      message: "Registered successfully",
      data: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) { next(err); }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email).toLowerCase() }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password");
    }
    res.json({
      success: true,
      message: "Login successful",
      data: {
        token: generateToken(user._id),
        user: { id: user._id, name: user.name, role: user.role, isApproved: user.isApproved },
      },
    });
  } catch (err) { next(err); }
};
