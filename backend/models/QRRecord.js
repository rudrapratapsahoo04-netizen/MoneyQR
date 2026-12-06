
const mongoose = require("mongoose");

const qrRecordSchema = new mongoose.Schema(
  {
    mobile: {
      type: String,
      required: true,
      match: /^[6-9]\d{9}$/,
    },

    upiId: {
      type: String,
      required: true,
      trim: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01,
      max: 1000000,
    },

    ipAddress: {
      type: String,
      default: "unknown",
    },

    paymentStatus: {
      type: String,
      enum: ["unverified", "success", "failed"],
      default: "unverified",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("QRRecord", qrRecordSchema);
