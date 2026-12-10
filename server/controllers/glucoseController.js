
const pool = require("../config/db");

// Add a new glucose reading
const addReading = async (req, res) => {
    try {
        const { reading_date, time_slot, value } = req.body;

        const user_id = req.user.id;

        const allowedSlots = [
            "Morning",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        // Validate required fields
        if (!reading_date || !time_slot || !value) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        if (!Number.isInteger(Number(value)) ||
            Number(value) < 40 || Number(value) > 600) {
            return res.status(400).json({
                message: "Glucose value must be between 40 and 600"
            });
        }

        const result = await pool.query(
            `INSERT INTO glucose_readings
            (user_id, reading_date, time_slot, value)
            SELECT $1, $2, $3, $4
            WHERE $2::date <= CURRENT_DATE
            RETURNING *`,
            [user_id, reading_date, time_slot, Number(value)]
        );

        if (result.rowCount === 0) {
            return res.status(400).json({
                message: "Future dates are not allowed"
            });
        }

        res.status(201).json({
            message: "Glucose reading added successfully!",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                message: "Reading for this time slot already exists"
            });
        }

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
};

const getReadings = async (req, res) => {
    try {
        const user_id = req.user.id;

        const result = await pool.query(
            `SELECT * FROM glucose_readings
             WHERE user_id = $1
             ORDER BY reading_date DESC, created_at DESC`,
            [user_id]
        );

        res.status(200).json({
            message: "Glucose readings fetched successfully!",
            total: result.rows.length,
            readings: result.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch glucose readings"
        });
    }
};

// Get daily glucose report

// Get daily glucose report
const getDailyReport = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                message: "Date is required"
            });
        }

        // Get daily statistics
        const result = await pool.query(
            `SELECT
                COUNT(*) AS total_readings,
                MAX(value) AS highest_value,
                MIN(value) AS lowest_value,
                ROUND(AVG(value), 1) AS average_value
             FROM glucose_readings
             WHERE user_id = $1
             AND reading_date::date = $2::date`,
            [user_id, date]
        );

        // Get individual readings by time slot
        const readingsResult = await pool.query(
            `SELECT id, reading_date, time_slot, value
             FROM glucose_readings
             WHERE user_id = $1
             AND reading_date::date = $2::date
             ORDER BY
                CASE time_slot
                    WHEN 'Morning' THEN 1
                    WHEN 'After breakfast' THEN 2
                    WHEN 'After lunch' THEN 3
                    WHEN 'After dinner' THEN 4
                END`,
            [user_id, date]
        );

        res.status(200).json({
            message: "Daily report fetched successfully!",
            date: date,
            report: result.rows[0],
            readings: readingsResult.rows
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch daily report"
        });
    }
};

// Get monthly glucose report

const getMonthlyReport = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { month, year } = req.query;

        if (!month || !year) {
            return res.status(400).json({
                message: "Month and year are required"
            });
        }

        // Current month report
        const currentResult = await pool.query(
            `SELECT
                COUNT(*) AS total_readings,
                MAX(value) AS highest_value,
                MIN(value) AS lowest_value,
                ROUND(AVG(value), 1) AS average_value
             FROM glucose_readings
             WHERE user_id = $1
             AND EXTRACT(MONTH FROM reading_date) = $2
             AND EXTRACT(YEAR FROM reading_date) = $3`,
            [user_id, month, year]
        );

        // Previous month calculation
        const previousDate = new Date(
            Number(year),
            Number(month) - 2,
            1
        );

        const previousMonth = previousDate.getMonth() + 1;
        const previousYear = previousDate.getFullYear();

        // Previous month report
        const previousResult = await pool.query(
            `SELECT
                COUNT(*) AS total_readings,
                MAX(value) AS highest_value,
                MIN(value) AS lowest_value,
                ROUND(AVG(value), 1) AS average_value
             FROM glucose_readings
             WHERE user_id = $1
             AND EXTRACT(MONTH FROM reading_date) = $2
             AND EXTRACT(YEAR FROM reading_date) = $3`,
            [user_id, previousMonth, previousYear]
        );

        res.status(200).json({
            message: "Monthly report fetched successfully!",
            current_month: {
                month: Number(month),
                year: Number(year),
                report: currentResult.rows[0]
            },
            previous_month: {
                month: previousMonth,
                year: previousYear,
                report: previousResult.rows[0]
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to fetch monthly report"
        });
    }
};


// Update glucose reading

// Update glucose reading
const updateReading = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { id } = req.params;
        const { reading_date, time_slot, value } = req.body;

        const allowedSlots = [
            "Morning",
            "After breakfast",
            "After lunch",
            "After dinner"
        ];

        if (!reading_date || !time_slot || value === undefined) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (!allowedSlots.includes(time_slot)) {
            return res.status(400).json({
                message: "Invalid time slot"
            });
        }

        if (
            !Number.isInteger(Number(value)) ||
            Number(value) < 40 ||
            Number(value) > 600
        ) {
            return res.status(400).json({
                message: "Glucose value must be between 40 and 600"
            });
        }

        const result = await pool.query(
            `UPDATE glucose_readings
             SET reading_date = $1,
                 time_slot = $2,
                 value = $3
             WHERE id = $4
               AND user_id = $5
               AND $1::date <= CURRENT_DATE
               AND NOT EXISTS (
                   SELECT 1
                   FROM glucose_readings existing
                   WHERE existing.user_id = $5
                     AND existing.reading_date::date = $1::date
                     AND existing.time_slot = $2
                     AND existing.id != $4
               )
             RETURNING *`,
            [reading_date, time_slot, Number(value), id, user_id]
        );

        if (result.rowCount === 0) {
            return res.status(409).json({
                message: "Reading not found, future date not allowed, or another reading already exists for this time slot"
            });
        }

        res.status(200).json({
            message: "Glucose reading updated successfully!",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === "23505") {
            return res.status(409).json({
                message: "Another reading already exists for this time slot"
            });
        }

        res.status(500).json({
            message: "Failed to update glucose reading"
        });
    }
};


// Delete glucose reading
const deleteReading = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM glucose_readings
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, user_id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: "Reading not found"
            });
        }

        res.status(200).json({
            message: "Glucose reading deleted successfully!",
            reading: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Failed to delete glucose reading"
        });
    }
};


module.exports = { addReading , getReadings, getDailyReport, getMonthlyReport, updateReading,deleteReading};
