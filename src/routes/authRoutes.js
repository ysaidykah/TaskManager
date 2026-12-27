const express = require("express");
const authController = require("../controllers/authController");
const requireObjectBody = require("../middleware/requireObjectBody");

const router = express.Router();

router.use(requireObjectBody);
router.post("/register", authController.register);
router.post("/login", authController.login);

module.exports = router;
