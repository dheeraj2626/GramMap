const express = require("express");
const router = express.Router();
const villageController = require("../controllers/villageController");
const authMiddleware = require("../middleware/auth");

router.get("/", villageController.getAllVillages);
router.get("/stats/public", villageController.getPublicStats);
router.get("/:id", villageController.getVillageById);
router.post("/", authMiddleware, villageController.createVillage);
router.put("/:id", authMiddleware, authMiddleware.adminOnly, villageController.updateVillage);
router.delete("/:id", authMiddleware, authMiddleware.adminOnly, villageController.deleteVillage);

module.exports = router;
