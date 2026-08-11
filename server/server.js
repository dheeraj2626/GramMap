require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const bcrypt = require("bcryptjs");
const db = require("./config/db");

// Import Routes
const adminRoutes = require("./routes/adminRoutes");
const villageRoutes = require("./routes/villageRoutes");
const locationRoutes = require("./routes/locationRoutes");
const permissionRoutes = require("./routes/permissionRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve local upload files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Wire up APIs
app.use("/api/admin", adminRoutes);
app.use("/api/villages", villageRoutes);
app.use("/api/locations", locationRoutes);
app.use("/api/permissions", permissionRoutes);

// Base route
app.get("/", (req, res) => {
    res.send("GramMap NSS Village Survey Operations REST API is running.");
});

// Database connectivity and auto-seeding
async function initServer() {
    try {
        // Test database pool connection
        const [testResult] = await db.query("SELECT 1");
        console.log("Database connection established successfully.");

        // Check if administrator table is empty
        const [admins] = await db.query("SELECT COUNT(*) AS count FROM admins");
        if (admins[0].count === 0) {
            const defaultUser = "admin";
            const defaultPass = "admin123";
            const hash = await bcrypt.hash(defaultPass, 10);
            
            await db.query("INSERT INTO admins (username, password_hash) VALUES (?, ?)", [defaultUser, hash]);
            console.log("\n=============================================");
            console.log("ADMIN ACCOUNT NOT FOUND. DEFAULT SEEDED:");
            console.log(`Username: ${defaultUser}`);
            console.log(`Password: ${defaultPass}`);
            console.log("=============================================\n");
        }

        // Auto-migration: Check if permission_requests table has password_hash column
        const [columns] = await db.query("SHOW COLUMNS FROM permission_requests LIKE 'password_hash'");
        if (columns.length === 0) {
            console.log("Altering permission_requests table to add password_hash...");
            await db.query("ALTER TABLE permission_requests ADD COLUMN password_hash VARCHAR(255) NULL");
            console.log("permission_requests table altered successfully.");
        }

        // Auto-migration: Ensure requester_email unique key exists
        const [indexes] = await db.query("SHOW INDEX FROM permission_requests WHERE Column_name = 'requester_email' AND Non_unique = 0");
        if (indexes.length === 0) {
            console.log("Altering permission_requests table to make requester_email unique...");
            try {
                // Populate NULL email values with unique placeholders first to satisfy NOT NULL UNIQUE constraints
                await db.query("UPDATE permission_requests SET requester_email = CONCAT('volunteer_', id, '@grammap.in') WHERE requester_email IS NULL");
                await db.query("ALTER TABLE permission_requests MODIFY COLUMN requester_email VARCHAR(255) NOT NULL");
                await db.query("ALTER TABLE permission_requests ADD UNIQUE (requester_email)");
                console.log("requester_email set to UNIQUE successfully.");
            } catch (e) {
                console.error("Warning: Could not make requester_email unique. Ensure there are no duplicate emails in permission_requests:", e.message);
            }
        }

        // Auto-migration: Check if locations table has volunteer_id column
        const [locColumns] = await db.query("SHOW COLUMNS FROM locations LIKE 'volunteer_id'");
        if (locColumns.length === 0) {
            console.log("Altering locations table to add volunteer_id...");
            await db.query("ALTER TABLE locations ADD COLUMN volunteer_id INT NULL");
            console.log("locations table altered successfully.");
        }

        // Auto-migration: Check if villages table has volunteer_id column
        const [vilColumns] = await db.query("SHOW COLUMNS FROM villages LIKE 'volunteer_id'");
        if (vilColumns.length === 0) {
            console.log("Altering villages table to add volunteer_id...");
            await db.query("ALTER TABLE villages ADD COLUMN volunteer_id INT NULL");
            console.log("villages table altered successfully.");
        }

        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error("Critical: Failed to connect to MySQL database or launch server.", err);
        process.exit(1);
    }
}

initServer();