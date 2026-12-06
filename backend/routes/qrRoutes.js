
const express = require("express");
const router = express.Router();

const QRRecord = require("../models/QRRecord");

// Save QR generation record
router.post("/generate", async (req, res) => {
  try {
    const { mobile, upiId, amount } = req.body;

    if (!/^[6-9]\d{9}$/.test(mobile || "")) {
      return res.status(400).json({
        success: false,
        message: "Invalid mobile number",
      });
    }

    if (!/^[\w.-]+@[\w.-]+$/.test(upiId || "")) {
      return res.status(400).json({
        success: false,
        message: "Invalid UPI ID",
      });
    }

    const amountValue = Number(amount);

    if (
      !Number.isFinite(amountValue) ||
      amountValue <= 0 ||
      amountValue > 1000000
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    // Server-detected client IP
    const ipAddress = req.ip || "unknown";

    const record = await QRRecord.create({
      mobile,
      upiId,
      amount: amountValue,
      ipAddress,
    });

    res.status(201).json({
      success: true,
      message: "QR record saved successfully",
      recordId: record._id,
      createdAt: record.createdAt,
    });

  } catch (error) {
    console.error("QR Record Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to save QR record",
    });
  }
});

module.exports = router;
