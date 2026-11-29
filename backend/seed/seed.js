const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Event = require("../models/Event");
const Registration = require("../models/Registration");

const inDays = (d, hour = 10) => {
  const t = new Date();
  t.setDate(t.getDate() + d);
  t.setHours(hour, 0, 0, 0);
  return t;
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({}), Event.deleteMany({}), Registration.deleteMany({})]);

  await User.create({ name: "Admin", email: "admin@campusconnect.com", password: "Admin@123", role: "admin" });
  const organizer = await User.create({
    name: "Tech Club Lead", email: "organizer@campusconnect.com", password: "Organizer@123",
    role: "organizer", isApproved: true, organization: "Tech Club",
  });
  const student = await User.create({
    name: "Demo Student", email: "student@campusconnect.com", password: "Student@123",
    role: "student", department: "Computer Science",
  });

  const events = await Event.insertMany([
    { title: "Hack the Campus 2026", description: "24-hour hackathon for all branches. Teams of up to 4. Prizes, food and mentors included.", category: "Technical", venue: "Main Auditorium", date: inDays(7, 9), capacity: 100, organizer: organizer._id, status: "approved" },
    { title: "React Workshop for Beginners", description: "Hands-on workshop covering components, hooks and building your first app. Bring your laptop.", category: "Workshop", venue: "Computer Lab 2", date: inDays(4, 14), capacity: 40, organizer: organizer._id, status: "approved" },
    { title: "Annual Cultural Fest", description: "Music, dance, drama and food stalls. Open to all students and faculty.", category: "Cultural", venue: "Open Air Theatre", date: inDays(20, 17), capacity: 300, organizer: organizer._id, status: "approved" },
    { title: "Inter-College Cricket Cup", description: "Knockout cricket tournament. Register your team at the sports office.", category: "Sports", venue: "College Ground", date: inDays(12, 8), capacity: 150, organizer: organizer._id, status: "approved" },
    { title: "Career in AI: Industry Talk", description: "Guest seminar by industry professionals on careers in AI and machine learning.", category: "Seminar", venue: "Seminar Hall 1", date: inDays(10, 11), capacity: 80, organizer: organizer._id, status: "approved" },
    { title: "Photography Walk", description: "Campus photography walk followed by a mini exhibition. Awaiting admin approval.", category: "Other", venue: "Campus Garden", date: inDays(15, 16), capacity: 25, organizer: organizer._id, status: "pending" },
  ]);

  // demo registration so "My Registrations" is not empty
  await Registration.create({ event: events[1]._id, student: student._id });
  await Event.updateOne({ _id: events[1]._id }, { $inc: { registeredCount: 1 } });

  console.log("Seed complete");
  process.exit(0);
})();
