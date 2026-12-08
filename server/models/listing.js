const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    category: {
      type: String,
      enum: ["plastic", "paper", "metal", "glass", "ewaste", "other"],
      required: true,
    },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, enum: ["kg", "pieces"], default: "kg" },
    expectedPrice: { type: Number, min: 0 },
    status: {
      type: String,
      enum: ["available", "reserved", "picked", "cancelled"],
      default: "available",
    },
    pickupAddress: { type: String, trim: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
    },
  },
  { timestamps: true }
);

listingSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Listing", listingSchema);