require("dotenv").config();

const bcrypt = require("bcryptjs");
const app = require("./app");
const { connectDatabase } = require("./src/config/database");
const { getJwtSecret } = require("./src/config/auth");
const User = require("./src/models/User");

async function seedAdmin() {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL || process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "ADMIN_NAME, ADMIN_EMAIL (or ADMIN_USERNAME), and ADMIN_PASSWORD must be configured",
    );
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) return;

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    role: "admin",
    status: process.env.ADMIN_STATUS || "active",
  });
  console.log("Initial admin account created");
}

async function startServer() {
  await connectDatabase();
  getJwtSecret();
  await seedAdmin();

  const port = Number(process.env.PORT || 4000);
  const server = app.listen(port, () => {
    console.log(`API server listening on port ${port}`);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => {
      server.close(() => process.exit(0));
    });
  }
}

startServer().catch((error) => {
  console.error("Server startup failed:", error.message);
  process.exit(1);
});
