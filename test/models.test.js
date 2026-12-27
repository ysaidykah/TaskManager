const assert = require("node:assert/strict");
const test = require("node:test");
const mongoose = require("mongoose");
const Task = require("../src/models/Task");
const User = require("../src/models/User");

test("user schema accepts valid fields and removes password hashes from JSON", async () => {
  const user = new User({
    name: "Example User",
    email: "example@example.com",
    passwordHash: "hashed-password",
    role: "user",
  });

  await user.validate();
  assert.equal(user.toJSON().passwordHash, undefined);
  assert.equal(user.toJSON().role, "user");
});

test("user schema rejects unsupported roles", async () => {
  const user = new User({
    name: "Example User",
    email: "example@example.com",
    passwordHash: "hashed-password",
    role: "owner",
  });

  await assert.rejects(user.validate(), (error) => error.errors.role.kind === "enum");
});

test("task schema requires a valid user reference and task fields", async () => {
  const task = new Task({
    title: "Plan study session",
    description: "Prepare the materials",
    dueDate: new Date("2027-01-01"),
    owner: new mongoose.Types.ObjectId(),
  });

  await task.validate();
  assert.equal(task.status, "pending");
});

test("task schema rejects an unsupported status", async () => {
  const task = new Task({
    title: "Plan study session",
    description: "Prepare the materials",
    dueDate: new Date("2027-01-01"),
    owner: new mongoose.Types.ObjectId(),
    status: "blocked",
  });

  await assert.rejects(task.validate(), (error) => error.errors.status.kind === "enum");
});
