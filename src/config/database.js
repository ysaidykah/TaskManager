const mongoose = require("mongoose");
const User = require("../models/User");
const Task = require("../models/Task");

async function connectDatabase() {
  const uri =
    process.env.MONGODB_URI ||
    (process.env.NODE_ENV === "production"
      ? ""
      : "mongodb://127.0.0.1:27017/taskmanager_mern");

  if (!uri) {
    throw new Error("MONGODB_URI must be configured for production");
  }

  await mongoose.connect(uri);
  await Promise.all([User.init(), Task.init()]);
  return mongoose.connection;
}

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

module.exports = { connectDatabase };
