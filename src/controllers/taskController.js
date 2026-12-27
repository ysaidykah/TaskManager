const taskService = require("../services/taskService");

async function list(req, res) {
  return res.json(await taskService.listTasks(req.user.id, req.query));
}

async function getById(req, res) {
  return res.json({ task: await taskService.getTask(req.user.id, req.params.id) });
}

async function create(req, res) {
  const { title, description, dueDate } = req.body;
  if (
    typeof title !== "string" ||
    typeof description !== "string" ||
    !title.trim() ||
    !description.trim() ||
    !dueDate
  ) {
    return res.status(400).json({ error: "Title, description, and due date are required" });
  }
  return res.status(201).json({
    task: await taskService.createTask(req.user.id, { title, description, dueDate }),
  });
}

async function update(req, res) {
  const { title, description, dueDate, status } = req.body;
  const updates = { title, description, dueDate, status };
  if (Object.values(updates).every((value) => value === undefined)) {
    return res.status(400).json({ error: "Provide at least one task field to update" });
  }
  return res.json({
    task: await taskService.updateTask(req.user.id, req.params.id, updates),
  });
}

async function updateStatus(req, res) {
  if (!["pending", "in_progress", "completed"].includes(req.body.status)) {
    return res.status(400).json({ error: "Invalid task status" });
  }
  return res.json({
    task: await taskService.updateTaskStatus(
      req.user.id,
      req.params.id,
      req.body.status,
    ),
  });
}

async function remove(req, res) {
  await taskService.deleteTask(req.user.id, req.params.id);
  return res.status(204).end();
}

module.exports = { list, getById, create, update, updateStatus, remove };
