const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Admin login handler
async function login(req, res) {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required." });
    }

    try {
        const [rows] = await db.query("SELECT * FROM admins WHERE username = ?", [username]);
        if (rows.length === 0) {
            return res.status(401).json({ message: "Invalid username or password." });
        }

        const admin = rows[0];
        const isMatch = await bcrypt.compare(password, admin.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid username or password." });
        }

        const token = jwt.sign(
            { id: admin.id, username: admin.username, role: "admin" },
            process.env.JWT_SECRET || "supersecretkey",
            { expiresIn: "1d" }
        );

        return res.json({
            token,
            admin: { id: admin.id, username: admin.username }
        });
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ message: "Server error during login." });
    }
}

// Admin dashboard analytics handler
async function getDashboardStats(req, res) {
    try {
        // Total villages
        const [[{ totalVillages }]] = await db.query("SELECT COUNT(*) AS totalVillages FROM villages");
        
        // Total locations
        const [[{ totalLocations }]] = await db.query("SELECT COUNT(*) AS totalLocations FROM locations");
        
        // Approved locations (approved = 1)
        const [[{ approvedLocations }]] = await db.query("SELECT COUNT(*) AS approvedLocations FROM locations WHERE approved = 1");
        
        // Pending locations (approved = 0)
        const [[{ pendingLocations }]] = await db.query("SELECT COUNT(*) AS pendingLocations FROM locations WHERE approved = 0");
        
        // Rejected locations (approved = 2)
        const [[{ rejectedLocations }]] = await db.query("SELECT COUNT(*) AS rejectedLocations FROM locations WHERE approved = 2");

        // Pending permission requests
        const [[{ pendingPermissions }]] = await db.query("SELECT COUNT(*) AS pendingPermissions FROM permission_requests WHERE status = 'PENDING'");

        // Get category distribution for charts
        const [categoryRows] = await db.query(
            "SELECT category, COUNT(*) AS count FROM locations WHERE approved = 1 GROUP BY category"
        );

        return res.json({
            totalVillages,
            totalLocations,
            approvedLocations,
            pendingLocations,
            rejectedLocations,
            pendingPermissions,
            categoryStats: categoryRows
        });
    } catch (err) {
        console.error("Error fetching dashboard stats:", err);
        return res.status(500).json({ message: "Server error fetching dashboard statistics." });
    }
}

module.exports = {
    login,
    getDashboardStats
};
