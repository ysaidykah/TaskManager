const Task = require("../models/Task");
const ApiError = require("../utils/ApiError");

function escapeRegex(value) {
  // Treat search text literally instead of allowing user-supplied regex patterns.
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function paginationOptions(query) {
  const page = Math.max(1, Number.parseInt(String(query.page || ""), 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(String(query.limit || ""), 10) || 10),
  );
  return { page, limit };
}

async function listTasks(ownerId, query) {
  const { page, limit } = paginationOptions(query);
  const filter = { owner: ownerId };

  if (query.status) {
    if (
      typeof query.status !== "string" ||
      !["pending", "in_progress", "completed"].includes(query.status)
    ) {
      throw new ApiError(400, "Invalid task status");
    }
    filter.status = query.status;
  }
  if (query.search) {
    const search = new RegExp(
      escapeRegex(String(query.search).trim()),
      "i",
    );
    filter.$or = [{ title: search }, { description: search }];
  }

  const [items, total] = await Promise.all([
    Task.find(filter)
      .sort({ dueDate: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Task.countDocuments(filter),
  ]);
  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

async function getTask(ownerId, taskId) {
  const task = await Task.findOne({ _id: taskId, owner: ownerId });
  if (!task) throw new ApiError(404, "Task not found");
  return task;
}

async function createTask(ownerId, data) {
  return Task.create({ ...data, owner: ownerId });
}

async function updateTask(ownerId, taskId, data) {
  const task = await Task.findOneAndUpdate(
    { _id: taskId, owner: ownerId },
    { $set: data },
    { returnDocument: "after", runValidators: true },
  );
  if (!task) throw new ApiError(404, "Task not found");
  return task;
}

async function deleteTask(ownerId, taskId) {
  const task = await Task.findOneAndDelete({ _id: taskId, owner: ownerId });
  if (!task) throw new ApiError(404, "Task not found");
}

async function updateTaskStatus(ownerId, taskId, status) {
  return updateTask(ownerId, taskId, { status });
}

module.exports = {
  listTasks,
  getTask,
  createTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
};
