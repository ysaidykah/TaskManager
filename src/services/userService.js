const bcrypt = require("bcryptjs");
const Task = require("../models/Task");
const User = require("../models/User");
const ApiError = require("../utils/ApiError");

function getPagination(query) {
  const page = Math.max(1, Number.parseInt(String(query.page || ""), 10) || 1);
  const limit = Math.min(
    50,
    Math.max(1, Number.parseInt(String(query.limit || ""), 10) || 10),
  );
  return { page, limit };
}

async function listUsers(query) {
  const { page, limit } = getPagination(query);
  const filter = {};

  if (query.search) {
    const search = new RegExp(
      String(query.search)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );
    filter.$or = [{ name: search }, { email: search }];
  }
  if (query.status) {
    if (typeof query.status !== "string" || !["active", "inactive"].includes(query.status)) {
      throw new ApiError(400, "Invalid user status");
    }
    filter.status = query.status;
  }
  if (query.role) {
    if (typeof query.role !== "string" || !["admin", "user"].includes(query.role)) {
      throw new ApiError(400, "Invalid user role");
    }
    filter.role = query.role;
  }

  const [items, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);
  return {
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

async function getUser(userId) {
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");
  return user;
}

async function createUser(data) {
  if (typeof data.password !== "string" || data.password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }
  if (typeof data.email !== "string") {
    throw new ApiError(400, "Email must be a string");
  }
  const passwordHash = await bcrypt.hash(data.password, 12);
  return User.create({
    name: data.name,
    email: data.email.trim().toLowerCase(),
    role: data.role || "user",
    status: data.status || "active",
    passwordHash,
  });
}

async function updateUser(userId, data, currentUserId) {
  const allowedFields = ["name", "email", "role", "status"];
  const updates = Object.fromEntries(
    Object.entries(data).filter(
      ([key, value]) => allowedFields.includes(key) && value !== undefined,
    ),
  );
  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "Provide at least one valid user field to update");
  }
  if (
    userId === currentUserId &&
    ((updates.role && updates.role !== "admin") || updates.status === "inactive")
  ) {
    throw new ApiError(400, "You cannot revoke your own administrator access");
  }
  if (updates.email !== undefined && typeof updates.email !== "string") {
    throw new ApiError(400, "Email must be a string");
  }
  if (updates.email) updates.email = updates.email.trim().toLowerCase();

  const user = await User.findByIdAndUpdate(
    userId,
    { $set: updates },
    { returnDocument: "after", runValidators: true },
  );
  if (!user) throw new ApiError(404, "User not found");
  return user;
}

async function deleteUser(userId, currentUserId) {
  if (userId === currentUserId) {
    throw new ApiError(400, "You cannot delete your own account");
  }
  const user = await User.findByIdAndDelete(userId);
  if (!user) throw new ApiError(404, "User not found");
  await Task.deleteMany({ owner: user._id });
}

module.exports = { listUsers, getUser, createUser, updateUser, deleteUser };
