const express = require("express");
const taskController = require("../controllers/taskController");
const authenticate = require("../middleware/authenticate");
const requireObjectBody = require("../middleware/requireObjectBody");

const router = express.Router();

router.use(authenticate, requireObjectBody);
router.route("/").get(taskController.list).post(taskController.create);
router
  .route("/:id")
  .get(taskController.getById)
  .put(taskController.update)
  .delete(taskController.remove);
router.patch("/:id/status", taskController.updateStatus);

module.exports = router;
