const mongoose = require("mongoose");
const Task = require("../models/Task");

const pickAllowedFields = (body) => {
  const allowed = {};
  if (body.title !== undefined) allowed.title = body.title;
  if (body.description !== undefined) allowed.description = body.description;
  if (body.isCompleted !== undefined) allowed.isCompleted = body.isCompleted;
  if (body.dueDate !== undefined) allowed.dueDate = body.dueDate;
  return allowed;
};

exports.createTask = async (req, res, next) => {
  try {
    const task = await Task.create({ ...pickAllowedFields(req.body), user: req.user.id });
    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

exports.getAllTasks = async (req, res, next) => {
  try {
    const filter = { user: req.user.id };
    if (req.query.completed !== undefined) {
      if (req.query.completed !== "true" && req.query.completed !== "false") {
        return res.status(400).json({ success: false, message: "completed query must be true or false" });
      }
      filter.isCompleted = req.query.completed === "true";
    }
    const tasks = await Task.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (err) {
    next(err);
  }
};

exports.getTaskById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID format" });
    }
    const task = await Task.findOne({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

exports.updateTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID format" });
    }
    const updates = pickAllowedFields(req.body);
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

exports.deleteTask = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid task ID format" });
    }
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }
    res.status(200).json({ success: true, message: "Task deleted successfully" });
  } catch (err) {
    next(err);
  }
};
