const express = require("express");
const router = express.Router();
const permissionController = require("../controllers/permissionController");
const authMiddleware = require("../middleware/auth");

router.post("/request", permissionController.requestPermission);
router.post("/check-status", permissionController.checkPermissionStatus);
router.post("/login", permissionController.loginVolunteer);
router.get("/me", authMiddleware, permissionController.getCurrentVolunteer);
router.get("/search", authMiddleware, permissionController.searchVolunteers);
router.get("/volunteer/:id", authMiddleware, permissionController.getVolunteerProfileWithLocations);
router.get("/", authMiddleware, authMiddleware.adminOnly, permissionController.getAllPermissions);
router.put("/:id/status", authMiddleware, authMiddleware.adminOnly, permissionController.updatePermissionStatus);

module.exports = router;
