
require("dotenv").config();

const dns = require("node:dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Women Safety System Backend is running!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});

// Registration and authentication routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/emergency", require("./routes/emergency"));
app.use("/api/contacts", require("./routes/contacts"));

// Start server after connecting to MongoDB
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully!");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
}

startServer();
