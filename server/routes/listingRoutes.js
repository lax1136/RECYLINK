const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
console.log("protect:", typeof protect);
const { createListing, getListings, getListingById, updateListing, deleteListing } = require("../controllers/listingController");
console.log("createListing:", typeof createListing);

router.post("/", protect, createListing);
router.get("/", getListings);
router.get("/:id", getListingById);
router.put("/:id", protect, updateListing);
router.delete("/:id", protect, deleteListing);

module.exports = router;