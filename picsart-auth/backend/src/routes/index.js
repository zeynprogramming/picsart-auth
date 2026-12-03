const { Router } = require("express");
const authRoutes = require("./auth.routes");
const usersRoutes = require("./users.routes");
const { getHealth } = require("../controllers/health.controller");

const router = Router();

router.get("/health", getHealth);
router.use("/auth", authRoutes);
router.use("/users", usersRoutes);

module.exports = router;
