const authService = require("../services/authService");

async function register(req, res) {
  const { name, email, password } = req.body;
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
  const user = await authService.register({ name, email, password });
  return res.status(201).json({ user });
}

async function login(req, res) {
  const { email, password } = req.body;
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return res.status(400).json({ error: "Email and password are required" });
  }
  const result = await authService.login({ email, password });
  return res.json(result);
}

module.exports = { register, login };
