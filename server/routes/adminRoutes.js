const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/auth");

router.post("/login", adminController.login);
router.get("/dashboard/stats", authMiddleware, authMiddleware.adminOnly, adminController.getDashboardStats);

module.exports = router;
