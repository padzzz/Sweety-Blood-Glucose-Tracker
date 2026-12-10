
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    addReading,
    getReadings,
    getDailyReport,
    getMonthlyReport,
    updateReading,
    deleteReading
} = require("../controllers/glucoseController");

// Add glucose reading
router.post("/add", authMiddleware, addReading);

// Get all glucose readings
router.get("/all", authMiddleware, getReadings);

router.get("/daily-report", authMiddleware, getDailyReport);

router.get("/monthly-report", authMiddleware, getMonthlyReport);

// Update glucose reading
router.put("/update/:id", authMiddleware,updateReading);

// Delete glucose reading
router.delete("/delete/:id", authMiddleware, deleteReading);
module.exports = router;
