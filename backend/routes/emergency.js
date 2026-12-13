
const express = require("express");
const mongoose = require("mongoose");

const Emergency = require("../models/Emergency");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Create SOS Alert
router.post("/sos", authMiddleware, async (req, res) => {
  try {
    const { latitude, longitude, accuracy } = req.body;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        message: "Valid GPS coordinates are required",
      });
    }

    const emergency = await Emergency.create({
      user: req.userId,
      latitude,
      longitude,
      accuracy:
        typeof accuracy === "number" &&
        Number.isFinite(accuracy) &&
        accuracy >= 0
          ? accuracy
          : null,
    });

    return res.status(201).json({
      message: "Emergency SOS created successfully",
      emergency,
    });
  } catch (error) {
    console.error("SOS creation error:", error);

    return res.status(500).json({
      message: "Failed to create emergency alert",
    });
  }
});

// Get Logged-in User's Emergency History
router.get("/history", authMiddleware, async (req, res) => {
  try {
    const emergencies = await Emergency.find({
      user: req.userId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Emergency history retrieved",
      emergencies,
    });
  } catch (error) {
    console.error("Emergency history error:", error);

    return res.status(500).json({
      message: "Failed to retrieve emergency history",
    });
  }
});

// Resolve SOS Alert
router.patch(
  "/:id/resolve",
  authMiddleware,
  async (req, res) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
          message: "Invalid emergency ID",
        });
      }

      const emergency = await Emergency.findOne({
        _id: req.params.id,
        user: req.userId,
      });

      if (!emergency) {
        return res.status(404).json({
          message: "Emergency record not found",
        });
      }

      if (emergency.status === "resolved") {
        return res.status(400).json({
          message: "Emergency is already resolved",
        });
      }

      emergency.status = "resolved";
      emergency.resolvedAt = new Date();

      await emergency.save();

      return res.status(200).json({
        message: "Emergency resolved successfully",
        emergency,
      });
    } catch (error) {
      console.error("SOS resolve error:", error);

      return res.status(500).json({
        message: "Failed to resolve emergency",
      });
    }
  }
);

module.exports = router;
