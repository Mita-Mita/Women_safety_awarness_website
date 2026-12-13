
const express = require("express");
const mongoose = require("mongoose");

const TrustedContact = require("../models/TrustedContact");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET all contacts of logged-in user
router.get("/", authMiddleware, async (req, res) => {
  try {
    const contacts = await TrustedContact.find({
      user: req.userId,
    }).sort({ createdAt: -1 });

    res.status(200).json({ contacts });
  } catch (error) {
    console.error("Get contacts error:", error);
    res.status(500).json({ message: "Failed to load contacts." });
  }
});

// ADD contact
router.post("/", authMiddleware, async (req, res) => {
  try {
    const { name, phone, relationship, email } = req.body;

    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({
        message: "Name and phone number are required.",
      });
    }

    const contact = await TrustedContact.create({
      user: req.userId,
      name: name.trim(),
      phone: phone.trim(),
      relationship: relationship || "Other",
      email: email || "",
    });

    res.status(201).json({
      message: "Trusted contact added successfully.",
      contact,
    });
  } catch (error) {
    console.error("Add contact error:", error);
    res.status(500).json({ message: "Failed to add contact." });
  }
});

// UPDATE contact
router.put("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid contact ID." });
    }

    const { name, phone, relationship, email } = req.body;

    if (!name?.trim() || !phone?.trim()) {
      return res.status(400).json({
        message: "Name and phone number are required.",
      });
    }

    const contact = await TrustedContact.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      {
        name: name.trim(),
        phone: phone.trim(),
        relationship: relationship || "Other",
        email: email || "",
      },
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({ message: "Contact not found." });
    }

    res.status(200).json({
      message: "Contact updated successfully.",
      contact,
    });
  } catch (error) {
    console.error("Update contact error:", error);
    res.status(500).json({ message: "Failed to update contact." });
  }
});

// DELETE contact
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid contact ID." });
    }

    const contact = await TrustedContact.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!contact) {
      return res.status(404).json({ message: "Contact not found." });
    }

    res.status(200).json({
      message: "Trusted contact deleted successfully.",
    });
  } catch (error) {
    console.error("Delete contact error:", error);
    res.status(500).json({ message: "Failed to delete contact." });
  }
});

module.exports = router;
