const { Router } = require("express");
const authenticate = require("../middlewares/authenticate");
const { getUserById } = require("../controllers/users.controller");

const router = Router();

router.get("/:id", authenticate, getUserById);

module.exports = router;
