const pool = require("./config/db");
const bcrypt = require("bcrypt");

const seedDatabase = async () => {
    try {
        console.log("Starting database seeding...");

        // Sample users
        const users = [
            {
                name: "Sweety",
                email: "sweety@example.com",
                password: "Sweety@123"
            },
            {
                name: "Arun",
                email: "arun@example.com",
                password: "Arun@123"
            },
            {
                name: "Priya",
                email: "priya@example.com",
                password: "Priya@123"
            }
        ];

        const userIds = {};

        // Insert users
        for (const user of users) {
            const existingUser = await pool.query(
                "SELECT id FROM users WHERE email = $1",
                [user.email]
            );

            if (existingUser.rowCount > 0) {
                userIds[user.email] = existingUser.rows[0].id;
                console.log('User already exists: ${user.email}');
                continue;
            }

            const hashedPassword = await bcrypt.hash(
                user.password,
                10
            );

            const result = await pool.query(
                `INSERT INTO users (name, email, password)
                 VALUES ($1, $2, $3)
                 RETURNING id`,
                [user.name, user.email, hashedPassword]
            );

            userIds[user.email] = result.rows[0].id;

            console.log('User created: ${user.email}');
        }

        // Sample glucose readings
        const readings = [
            {
                email: "sweety@example.com",
                date: "2026-12-01",
                slot: "Morning",
                value: 110
            },
            {
                email: "sweety@example.com",
                date: "2026-12-01",
                slot: "After breakfast",
                value: 145
            },
            {
                email: "sweety@example.com",
                date: "2026-12-01",
                slot: "After lunch",
                value: 130
            },
            {
                email: "sweety@example.com",
                date: "2026-12-01",
                slot: "After dinner",
                value: 125
            },
            {
                email: "arun@example.com",
                date: "2026-12-02",
                slot: "Morning",
                value: 100
            },
            {
                email: "arun@example.com",
                date: "2026-12-02",
                slot: "After breakfast",
                value: 140
            },
            {
                email: "priya@example.com",
                date: "2026-12-03",
                slot: "Morning",
                value: 120
            },
            {
                email: "priya@example.com",
                date: "2026-12-03",
                slot: "After lunch",
                value: 160
            }
        ];

        // Insert readings without duplicates
        for (const reading of readings) {
            const userId = userIds[reading.email];

            await pool.query(
                `INSERT INTO glucose_readings
                 (user_id, reading_date, time_slot, value)
                 VALUES ($1, $2, $3, $4)
                 ON CONFLICT (user_id, reading_date, time_slot)
                 DO NOTHING`,
                [
                    userId,
                    reading.date,
                    reading.slot,
                    reading.value
                ]
            );
        }

        console.log("Database seeding completed successfully!");

    } catch (error) {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
};

seedDatabase();