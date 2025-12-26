
import mongoose from "mongoose";

const timerSchema = new mongoose.Schema({
  shopDomain: {
    type: String,
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: true,
  },
  productId: {
    type: String,
    default: null, // If null, applies globally or to specific collection? For now assume product specific or global
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  settings: {
    description: { type: String, default: "Special Offer Ends In:" },
    textColor: { type: String, default: "#000000" },
    backgroundColor: { type: String, default: "#ffffff" },
    fontSize: { type: String, default: "16px" },
    placement: { type: String, default: "top" }, // top, bottom, etc.
    urgencyThreshold: { type: Number, default: 5 }, // minutes
    urgencyColor: { type: String, default: "#ff0000" },
  },
}, { timestamps: true });

const Timer = mongoose.model("Timer", timerSchema);

export default Timer;
