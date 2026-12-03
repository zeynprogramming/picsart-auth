const { Router } = require("express");
const authenticate = require("../middlewares/authenticate");
const auth = require("../controllers/auth.controller");

const router = Router();

// Բաց երթուղիներ
router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/logout", auth.logout);

// Պաշտպանված երթուղիներ (պահանջում են մուտք)
router.get("/profile", authenticate, auth.getProfile);
router.patch("/profile", authenticate, auth.updateProfile);
router.patch("/password", authenticate, auth.changePassword);
router.delete("/account", authenticate, auth.deleteAccount);

module.exports = router;
