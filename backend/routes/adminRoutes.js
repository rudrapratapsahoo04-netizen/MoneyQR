
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const Admin = require("../models/Admin");
const QRRecord = require("../models/QRRecord");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ADMIN LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password required",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: "admin",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      token,
      admin: {
        id: admin._id,
        email: admin.email,
      },
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
});

// VERIFY ADMIN
router.get("/verify", authMiddleware, (req, res) => {
  res.json({
    success: true,
    admin: req.admin,
  });
});

// GET RECORDS + SEARCH + DATE FILTER
router.get("/records", authMiddleware, async (req, res) => {
  try {
    const { search = "", from = "", to = "" } = req.query;

    const filter = {};

    if (search.trim()) {
      const safeSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      const regex = new RegExp(safeSearch, "i");

      filter.$or = [
        { mobile: regex },
        { upiId: regex },
        { ipAddress: regex },
      ];
    }

    if (from || to) {
      filter.createdAt = {};

      if (from) {
        const start = new Date(`${from}T00:00:00.000Z`);

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid start date",
          });
        }

        filter.createdAt.$gte = start;
      }

      if (to) {
        const end = new Date(`${to}T23:59:59.999Z`);

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            success: false,
            message: "Invalid end date",
          });
        }

        filter.createdAt.$lte = end;
      }
    }

    const [records, total, amountResult] = await Promise.all([
      QRRecord.find(filter)
        .sort({ createdAt: -1 })
        .limit(500)
        .lean(),

      QRRecord.countDocuments(filter),

      QRRecord.aggregate([
        { $match: filter },
        {
          $group: {
            _id: null,
            totalAmount: { $sum: "$amount" },
          },
        },
      ]),
    ]);

    res.json({
      success: true,
      total,
      totalAmount: amountResult[0]?.totalAmount || 0,
      records,
    });

  } catch (error) {
    console.error("Fetch Records Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch records",
    });
  }
});

// DELETE RECORD
router.delete(
  "/records/:id",
  authMiddleware,
  async (req, res) => {
    try {
      const { id } = req.params;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid record ID",
        });
      }

      const deleted = await QRRecord.findByIdAndDelete(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          message: "Record not found",
        });
      }

      res.json({
        success: true,
        message: "Record deleted successfully",
      });

    } catch (error) {
      console.error("Delete Error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to delete record",
      });
    }
  }
);

module.exports = router;
