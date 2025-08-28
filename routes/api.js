const express = require("express");
const router = express.Router();
const User = require("../models/user");

// POST /api/users - create a user
router.post("/api/users", async (req, res) => {
  const { username } = req.body;
  try {
    const newUser = new User({ username });
    await newUser.save();
    res.json({ username: newUser.username, _id: newUser._id });
  } catch (err) {
    res.status(500).json({ error: "Username must be unique" });
  }
});

// GET /api/users - get all users
router.get("/api/users", async (req, res) => {
  const users = await User.find({}, "username _id");
  res.json(users);
});

// POST /api/users/:_id/exercises
router.post("/api/users/:_id/exercises", async (req, res) => {
  const { description, duration, date } = req.body;
  const { _id } = req.params;

  try {
    const user = await User.findById(_id);
    if (!user) return res.json({ error: "User not found" });

    const exercise = {
      description,
      duration: parseInt(duration),
      date: date ? new Date(date) : new Date(),
    };

    user.log.push(exercise);
    await user.save();

    res.json({
      _id: user._id,
      username: user.username,
      date: exercise.date.toDateString(),
      duration: exercise.duration,
      description: exercise.description,
    });
  } catch (err) {
    res.status(500).json({ error: "Error adding exercise" });
  }
});

// GET /api/users/:_id/logs
router.get("/api/users/:_id/logs", async (req, res) => {
  const { _id } = req.params;
  const { from, to, limit } = req.query;

  try {
    const user = await User.findById(_id);
    if (!user) return res.json({ error: "User not found" });

    let log = [...user.log];

    if (from) {
      const fromDate = new Date(from);
      log = log.filter((e) => new Date(e.date) >= fromDate);
    }

    if (to) {
      const toDate = new Date(to);
      log = log.filter((e) => new Date(e.date) <= toDate);
    }

    if (limit) {
      log = log.slice(0, parseInt(limit));
    }

    const formattedLog = log.map((e) => ({
      description: e.description,
      duration: e.duration,
      date: new Date(e.date).toDateString(),
    }));

    res.json({
      _id: user._id,
      username: user.username,
      count: formattedLog.length,
      log: formattedLog,
    });
  } catch (err) {
    res.status(500).json({ error: "Error retrieving logs" });
  }
});

module.exports = router;
