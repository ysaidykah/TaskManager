const userService = require("../services/userService");

async function list(req, res) {
  return res.json(await userService.listUsers(req.query));
}

async function getById(req, res) {
  return res.json({ user: await userService.getUser(req.params.id) });
}

async function create(req, res) {
  const { name, email, password, role, status } = req.body;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    !name.trim() ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({ error: "Name, email, and password are required" });
  }
  return res.status(201).json({
    user: await userService.createUser({ name, email, password, role, status }),
  });
}

async function update(req, res) {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "Request body must be a JSON object" });
  }
  return res.json({
    user: await userService.updateUser(
      req.params.id,
      req.body,
      req.user.id,
    ),
  });
}

async function remove(req, res) {
  await userService.deleteUser(req.params.id, req.user.id);
  return res.status(204).end();
}

module.exports = { list, getById, create, update, remove };
