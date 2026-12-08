const mongoose = require("mongoose");
const User = require("../models/user");
const Pickup = require("../models/pickup");
const Listing = require("../models/Listing");

// @desc    Seller requests a specific collector for a listing
// @route   POST /api/pickups
// @access  Private (seller)
const createPickup = async (req, res) => {
  try {
    const { listingId, collectorId, scheduledAt, notes } = req.body;

    if (!mongoose.isValidObjectId(listingId) || !mongoose.isValidObjectId(collectorId)) {
      return res
        .status(400)
        .json({ message: "Valid listingId and collectorId are required" });
    }

    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({ message: "Listing not found" });
    }

    // Only the owner of the listing can request a collector
    if (listing.seller.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Only the seller can request a pickup for this listing" });
    }

    const collector = await User.findById(collectorId);
    if (!collector) {
      return res.status(404).json({ message: "Collector not found" });
    }

    if (collector._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot choose yourself as the collector" });
    }

    // One active pickup per listing at a time
    const existing = await Pickup.findOne({
      listing: listing._id,
      status: { $in: ["requested", "accepted"] },
    });
    if (existing) {
      return res
        .status(400)
        .json({ message: "This listing already has an active pickup" });
    }

    const pickup = await Pickup.create({
      listing: listing._id,
      seller: req.user._id,
      collector: collector._id,
      scheduledAt,
      notes,
    });

    res.status(201).json(pickup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get pickups where the logged-in user is the seller or collector
// @route   GET /api/pickups
// @access  Private
const getMyPickups = async (req, res) => {
  try {
    const pickups = await Pickup.find({
      $or: [{ seller: req.user._id }, { collector: req.user._id }],
    })
      .populate("listing", "category pickupAddress")
      .populate("seller", "name")
      .populate("collector", "name")
      .sort({ createdAt: -1 });

    res.json(pickups);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update pickup status (accept / cancel / complete)
// @route   PATCH /api/pickups/:id/status
// @access  Private
const updatePickupStatus = async (req, res) => {
  try {
    const { status, agreedPrice } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid pickup id" });
    }

    // Which current statuses each new status may come from
    const allowedFrom = {
      accepted: ["requested"],
      completed: ["accepted"],
      cancelled: ["requested", "accepted"],
    };

    if (!allowedFrom[status]) {
      return res
        .status(400)
        .json({ message: "Status must be accepted, completed or cancelled" });
    }

    const pickup = await Pickup.findById(req.params.id);
    if (!pickup) {
      return res.status(404).json({ message: "Pickup not found" });
    }

    const userId = req.user._id.toString();
    const isSeller = pickup.seller.toString() === userId;
    const isCollector = pickup.collector.toString() === userId;

    // Only the two people involved can touch this pickup
    if (!isSeller && !isCollector) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Only the collector can accept or complete
if ((status === "accepted" || status === "completed") && !isCollector) {
  return res
    .status(403)
    .json({ message: `Only the collector can mark a pickup as ${status}` });
}

    // Block invalid jumps, e.g. completing a pickup that was never accepted
    if (!allowedFrom[status].includes(pickup.status)) {
      return res.status(400).json({
        message: `Cannot change a ${pickup.status} pickup to ${status}`,
      });
    }

    pickup.status = status;

    if (status === "accepted" && agreedPrice !== undefined) {
      if (typeof agreedPrice !== "number" || agreedPrice < 0) {
        return res.status(400).json({ message: "agreedPrice must be a positive number" });
      }
      pickup.agreedPrice = agreedPrice;
    }

    if (status === "completed") {
      pickup.completedAt = new Date();
    }

    await pickup.save();
    res.json(pickup);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createPickup, getMyPickups, updatePickupStatus };