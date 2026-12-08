const express = require("express");
const { createPickup, getMyPickups, updatePickupStatus } = require("../controllers/pickupController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.route("/").post(protect, createPickup).get(protect, getMyPickups);
router.patch("/:id/status", protect, updatePickupStatus);

module.exports = router;