const mongoose = require("mongoose");

const pickupSchema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Listing",
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    collector: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["requested", "accepted", "completed", "cancelled"],
      default: "requested",
    },
    scheduledAt: { type: Date },
    agreedPrice: { type: Number, min: 0 },
    notes: { type: String, trim: true },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pickup", pickupSchema);