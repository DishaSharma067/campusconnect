const mongoose = require("mongoose");
const { CATEGORIES } = require("../utils/constants");

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, "Title is required"], trim: true },
    description: { type: String, required: [true, "Description is required"] },
    category: { type: String, enum: CATEGORIES, default: "Other" },
    venue: { type: String, required: [true, "Venue is required"], trim: true },
    date: { type: Date, required: [true, "Date is required"] },
    capacity: { type: Number, required: [true, "Capacity is required"], min: [1, "Capacity must be at least 1"] },
    registeredCount: { type: Number, default: 0, min: 0 },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    adminNote: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
