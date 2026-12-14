const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { Resend } = require("resend");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const resend = new Resend(process.env.RESEND_API_KEY);

const RAILRADAR_API = "https://api.railradar.in/v1";

// -----------------------------
// Health check
// -----------------------------

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "RailAvail backend is running 🚆",
  });
});

// -----------------------------
// REAL TRAIN SEARCH
// -----------------------------

app.get("/api/trains", async (req, res) => {
  try {
    const { from, to, date } = req.query;

    if (!from || !to || !date) {
      return res.status(400).json({
        success: false,
        message: "from, to and date are required",
      });
    }

    const url =
      `${RAILRADAR_API}/trains/between/` +
      `${encodeURIComponent(from)}/` +
      `${encodeURIComponent(to)}` +
      `?date=${encodeURIComponent(date)}`;

    console.log("🚆 Searching trains...");
    console.log(`From: ${from}`);
    console.log(`To: ${to}`);
    console.log(`Date: ${date}`);

    const apiKey = process.env.RAILRADAR_API_KEY.trim();

console.log("🔑 Using RailRadar key length:", apiKey.length);

const response = await fetch(url, {
  method: "GET",
  headers: {
  "X-Api-Key": apiKey,
  "Accept": "application/json",
},
});

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ RailRadar error:", data);

      return res.status(response.status).json({
        success: false,
        message: "RailRadar API error",
        error: data,
      });
    }

    // Sirf useful train information extension ko bhejna
    const trains = (data.data?.trains || []).map((item) => ({
      trainNumber: item.train?.number,
      trainName: item.train?.name,
      trainType: item.train?.type,

      from: {
        code: item.from?.code,
        name: item.from?.name,
        departure: item.from?.departure,
      },

      to: {
        code: item.to?.code,
        name: item.to?.name,
        arrival: item.to?.arrival,
      },

      distance: item.distance,
      duration: item.duration,
    }));

    return res.json({
      success: true,
      from: data.data?.from,
      to: data.data?.to,
      count: trains.length,
      trains,
    });

  } catch (error) {
    console.error("❌ Server error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch trains",
      error: error.message,
    });
  }
});

// -----------------------------
// MONITOR
// -----------------------------

app.post("/api/monitor", async (req, res) => {
  try {
    const {
      fromStation,
      toStation,
      fromDate,
      toDate,
      travelClass,
      alternateTrains,
      email,
    } = req.body;

    if (
      !fromStation ||
      !toStation ||
      !fromDate ||
      !toDate ||
      !travelClass
    ) {
      return res.status(400).json({
        success: false,
        message: "Required fields are missing",
      });
    }

    console.log("🚆 New monitoring request:");
    console.log({
      fromStation,
      toStation,
      fromDate,
      toDate,
      travelClass,
      alternateTrains,
      email,
    });

    return res.json({
      success: true,
      message: "Monitoring request received",
    });

  } catch (error) {
    console.error("❌ Monitor error:", error);

    return res.status(500).json({
      success: false,
      message: "Monitoring failed",
    });
  }
});

// -----------------------------
// START SERVER
// -----------------------------

app.listen(PORT, () => {
  console.log("");
  console.log("=================================");
  console.log("🚆 RailAvail Backend");
  console.log("=================================");
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log("=================================");
 console.log(
  "RailRadar key length:",
  process.env.RAILRADAR_API_KEY?.length
);
  console.log("");
});