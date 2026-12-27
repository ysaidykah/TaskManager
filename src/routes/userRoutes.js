const express = require("express");
const userController = require("../controllers/userController");
const authenticate = require("../middleware/authenticate");
const authorizeRole = require("../middleware/authorizeRole");
const requireObjectBody = require("../middleware/requireObjectBody");

const router = express.Router();

router.use(authenticate, authorizeRole("admin"), requireObjectBody);
router.route("/").get(userController.list).post(userController.create);
router
  .route("/:id")
  .get(userController.getById)
  .patch(userController.update)
  .delete(userController.remove);

module.exports = router;
