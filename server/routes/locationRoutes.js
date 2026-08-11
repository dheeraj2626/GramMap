const express = require("express");
const router = express.Router();
const locationController = require("../controllers/locationController");
const authMiddleware = require("../middleware/auth");
const uploadMiddleware = require("../middleware/upload");

router.get("/", locationController.getApprovedLocations);
router.get("/check-duplicate", locationController.checkDuplicateLocation);
router.get("/all", authMiddleware, authMiddleware.adminOnly, locationController.getAllLocationsAdmin);
router.get("/:id", locationController.getLocationById);

// Submit location handles multipart image upload
router.post("/", authMiddleware, uploadMiddleware.single("image"), locationController.submitLocation);

router.put("/:id", authMiddleware, locationController.editLocation);
router.put("/:id/status", authMiddleware, authMiddleware.adminOnly, locationController.updateLocationStatus);
router.delete("/:id", authMiddleware, authMiddleware.adminOnly, locationController.deleteLocation);

module.exports = router;
