const db = require("../config/db");
const jwt = require("jsonwebtoken");

// Get all villages with total locations counts and optional search
async function getAllVillages(req, res) {
    const { search } = req.query;
    let query = `
        SELECT v.*, COUNT(l.id) AS totalLocations 
        FROM villages v 
        LEFT JOIN locations l ON v.id = l.village_id AND l.approved = 1
    `;
    let params = [];

    if (search) {
        query += " WHERE v.village_name LIKE ? OR v.district LIKE ? OR v.state LIKE ?";
        const searchTerm = `%${search}%`;
        params = [searchTerm, searchTerm, searchTerm];
    }

    query += " GROUP BY v.id ORDER BY v.village_name ASC";

    try {
        const [rows] = await db.query(query, params);
        return res.json(rows);
    } catch (err) {
        console.error("Error listing villages:", err);
        return res.status(500).json({ message: "Server error listing villages." });
    }
}

// Get single village details, stats, and locations (filtered by user session visibility)
async function getVillageById(req, res) {
    const { id } = req.params;

    // Optional auth check for locations visibility filtering
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];
    let currentUser = null;
    if (token) {
        try {
            currentUser = jwt.verify(token, process.env.JWT_SECRET || "supersecretkey");
            if (currentUser.username && !currentUser.role) {
                currentUser.role = "admin";
            }
        } catch (e) {
            // Ignore token parse errors
        }
    }

    try {
        const [villageRows] = await db.query("SELECT * FROM villages WHERE id = ?", [id]);
        if (villageRows.length === 0) {
            return res.status(404).json({ message: "Village not found." });
        }

        const village = villageRows[0];

        // Fetch stats and locations based on user visibility rules
        let filter = "";
        let queryParams = [id];
        let statsParams = [id];

        if (!currentUser) {
            // Guest sees only admin-submitted locations (volunteer_id is null)
            filter = " AND volunteer_id IS NULL";
        } else if (currentUser.role === "volunteer") {
            // Volunteer sees only locations they submitted
            filter = " AND volunteer_id = ?";
            queryParams.push(currentUser.id);
            statsParams.push(currentUser.id);
        }

        const [[{ totalLocations }]] = await db.query(
            "SELECT COUNT(*) AS totalLocations FROM locations WHERE village_id = ? AND approved = 1" + filter, statsParams
        );
        const [[{ totalTemples }]] = await db.query(
            "SELECT COUNT(*) AS totalTemples FROM locations WHERE village_id = ? AND approved = 1 AND category = 'Temple'" + filter, statsParams
        );
        const [[{ totalPonds }]] = await db.query(
            "SELECT COUNT(*) AS totalPonds FROM locations WHERE village_id = ? AND approved = 1 AND category = 'Pond'" + filter, statsParams
        );
        const [[{ totalSchools }]] = await db.query(
            "SELECT COUNT(*) AS totalSchools FROM locations WHERE village_id = ? AND approved = 1 AND category = 'School'" + filter, statsParams
        );

        // Fetch all approved locations
        const [locations] = await db.query(
            "SELECT * FROM locations WHERE village_id = ? AND approved = 1" + filter + " ORDER BY location_name ASC", queryParams
        );

        return res.json({
            village,
            stats: {
                totalLocations,
                totalTemples,
                totalPonds,
                totalSchools
            },
            locations
        });
    } catch (err) {
        console.error("Error fetching village details:", err);
        return res.status(500).json({ message: "Server error fetching village details." });
    }
}

// Create a village (Admin or Approved Volunteer)
async function createVillage(req, res) {
    const { village_name, district, state, description } = req.body;

    // 1. Verify Authorization: Admin or Approved Volunteer
    if (!req.user) {
        return res.status(401).json({ message: "Access denied. Authentication required." });
    }

    let isAuthorized = false;
    if (req.user.role === "admin") {
        isAuthorized = true;
    } else if (req.user.role === "volunteer") {
        try {
            const [perms] = await db.query(
                "SELECT status FROM permission_requests WHERE id = ?",
                [req.user.id]
            );
            if (perms.length > 0 && perms[0].status === "APPROVED") {
                isAuthorized = true;
            }
        } catch (dbErr) {
            console.error("Database error checking permission:", dbErr);
            return res.status(500).json({ message: "Server error checking volunteer status." });
        }
    }

    if (!isAuthorized) {
        return res.status(403).json({ 
            message: "Only approved volunteers or administrators can submit new villages." 
        });
    }

    if (!village_name) {
        return res.status(400).json({ message: "Village name is required." });
    }

    const volunteerId = req.user.role === "volunteer" ? req.user.id : null;

    try {
        const [result] = await db.query(
            "INSERT INTO villages (village_name, district, state, description, volunteer_id) VALUES (?, ?, ?, ?, ?)",
            [village_name, district || null, state || null, description || null, volunteerId]
        );
        
        return res.status(201).json({
            message: "Village created successfully.",
            villageId: result.insertId
        });
    } catch (err) {
        console.error("Error creating village:", err);
        return res.status(500).json({ message: "Server error creating village." });
    }
}

// Update a village (Admin only)
async function updateVillage(req, res) {
    const { id } = req.params;
    const { village_name, district, state, description } = req.body;

    if (!village_name) {
        return res.status(400).json({ message: "Village name is required." });
    }

    try {
        const [result] = await db.query(
            "UPDATE villages SET village_name = ?, district = ?, state = ?, description = ? WHERE id = ?",
            [village_name, district || null, state || null, description || null, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Village not found." });
        }

        return res.json({ message: "Village updated successfully." });
    } catch (err) {
        console.error("Error updating village:", err);
        return res.status(500).json({ message: "Server error updating village." });
    }
}

// Delete a village (Admin only)
async function deleteVillage(req, res) {
    const { id } = req.params;

    try {
        // Delete dependent locations first to avoid constraint issues or floating items
        await db.query("DELETE FROM locations WHERE village_id = ?", [id]);

        const [result] = await db.query("DELETE FROM villages WHERE id = ?", [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Village not found." });
        }

        return res.json({ message: "Village deleted successfully." });
    } catch (err) {
        console.error("Error deleting village:", err);
        return res.status(500).json({ message: "Server error deleting village." });
    }
}

// Get public summary statistics
async function getPublicStats(req, res) {
    try {
        const [[{ volunteersCount }]] = await db.query(
            "SELECT COUNT(*) AS volunteersCount FROM permission_requests WHERE status = 'APPROVED'"
        );
        const [[{ villagesCount }]] = await db.query(
            "SELECT COUNT(*) AS villagesCount FROM villages"
        );
        const [[{ locationsCount }]] = await db.query(
            "SELECT COUNT(*) AS locationsCount FROM locations"
        );
        const [[{ approvedLocationsCount }]] = await db.query(
            "SELECT COUNT(*) AS approvedLocationsCount FROM locations WHERE approved = 1"
        );

        return res.json({
            volunteers: volunteersCount || 0,
            villages: villagesCount || 0,
            totalSubmissions: locationsCount || 0,
            locationsMapped: approvedLocationsCount || 0
        });
    } catch (err) {
        console.error("Error fetching public stats:", err);
        return res.status(500).json({ message: "Server error fetching stats." });
    }
}

module.exports = {
    getAllVillages,
    getVillageById,
    createVillage,
    updateVillage,
    deleteVillage,
    getPublicStats
};
