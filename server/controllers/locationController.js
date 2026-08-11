const db = require("../config/db");
const { uploadImage } = require("../services/cloudinary");
const fs = require("fs");
const jwt = require("jsonwebtoken");

const VALID_CATEGORIES = [
    "Temple",
    "Pond",
    "Lake",
    "School",
    "Hospital",
    "Anganwadi",
    "Borewell",
    "Water Tank",
    "Panchayat Office",
    "Community Hall",
    "Survey Point",
    "Other"
];

// Haversine formula to compute distance in meters between two lat/lng pairs
function getDistanceInMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000; // Radius of Earth in meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Get approved locations with filters (Public)
async function getApprovedLocations(req, res) {
    const { village_id, category, search } = req.query;
    let query = "SELECT l.*, v.village_name FROM locations l JOIN villages v ON l.village_id = v.id WHERE l.approved = 1";
    let params = [];

    if (village_id) {
        query += " AND l.village_id = ?";
        params.push(village_id);
    }

    if (category) {
        query += " AND l.category = ?";
        params.push(category);
    }

    if (search) {
        query += " AND (l.location_name LIKE ? OR l.description LIKE ?)";
        const searchLike = `%${search}%`;
        params.push(searchLike, searchLike);
    }

    query += " ORDER BY l.created_at DESC";

    try {
        const [rows] = await db.query(query, params);
        return res.json(rows);
    } catch (err) {
        console.error("Error listing approved locations:", err);
        return res.status(500).json({ message: "Server error listing approved locations." });
    }
}

// Get all locations (Admin only)
async function getAllLocationsAdmin(req, res) {
    try {
        const [rows] = await db.query(
            "SELECT l.*, v.village_name FROM locations l LEFT JOIN villages v ON l.village_id = v.id ORDER BY l.created_at DESC"
        );
        return res.json(rows);
    } catch (err) {
        console.error("Error listing all locations:", err);
        return res.status(500).json({ message: "Server error listing all locations." });
    }
}

// Get location by id (Public)
async function getLocationById(req, res) {
    const { id } = req.params;

    try {
        const [rows] = await db.query(
            "SELECT l.*, v.village_name, v.district, v.state FROM locations l LEFT JOIN villages v ON l.village_id = v.id WHERE l.id = ?",
            [id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Location not found." });
        }

        return res.json(rows[0]);
    } catch (err) {
        console.error("Error fetching location:", err);
        return res.status(500).json({ message: "Server error fetching location." });
    }
}

// Check for nearby locations within 20m (Public)
async function checkDuplicateLocation(req, res) {
    const { latitude, longitude, village_id } = req.query;

    if (!latitude || !longitude) {
        return res.status(400).json({ message: "Latitude and longitude are required." });
    }

    const latVal = parseFloat(latitude);
    const lngVal = parseFloat(longitude);

    try {
        // Query locations in the same village to optimize (or globally)
        let query = "SELECT id, location_name, latitude, longitude, category, approved FROM locations";
        let params = [];

        if (village_id) {
            query += " WHERE village_id = ?";
            params.push(village_id);
        }

        const [locations] = await db.query(query, params);
        const duplicates = [];

        for (const loc of locations) {
            // Ensure coordinates exist on the db record
            if (loc.latitude && loc.longitude) {
                const distance = getDistanceInMeters(latVal, lngVal, parseFloat(loc.latitude), parseFloat(loc.longitude));
                if (distance <= 20) {
                    duplicates.push({
                        id: loc.id,
                        location_name: loc.location_name,
                        category: loc.category,
                        approved: loc.approved,
                        distance: Math.round(distance)
                    });
                }
            }
        }

        return res.json({
            isDuplicate: duplicates.length > 0,
            duplicates
        });
    } catch (err) {
        console.error("Error checking duplicate location:", err);
        return res.status(500).json({ message: "Server error checking duplicate locations." });
    }
}

// Submit a new location (Admin or Approved Volunteer)
async function submitLocation(req, res) {
    const { village_id, location_name, latitude, longitude, category, description } = req.body;

    if (!req.user) {
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(401).json({ message: "Access denied. Authentication required." });
    }

    let isAuthorized = false;
    let approvedVal = 0; // default pending for volunteers

    if (req.user.role === "admin") {
        isAuthorized = true;
        approvedVal = 1; // auto-approved for admin submissions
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
            console.error("Database error verifying permission:", dbErr);
            if (req.file) {
                try { fs.unlinkSync(req.file.path); } catch (e) {}
            }
            return res.status(500).json({ message: "Server error verifying volunteer permission." });
        }
    }

    if (!isAuthorized) {
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(403).json({ 
            message: "Only approved volunteers or administrators can submit locations." 
        });
    }

    // Validate standard inputs
    if (!village_id || !location_name || !latitude || !longitude || !category) {
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(400).json({ message: "Village, location name, category, and coordinates are required." });
    }

    if (!VALID_CATEGORIES.includes(category)) {
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(400).json({ message: "Invalid location category." });
    }

    // Enforce 15 locations limit per village
    try {
        const [[{ count }]] = await db.query(
            "SELECT COUNT(*) AS count FROM locations WHERE village_id = ? AND approved = 1",
            [parseInt(village_id)]
        );

        if (count >= 15) {
            if (req.file) {
                try { fs.unlinkSync(req.file.path); } catch (e) {}
            }
            return res.status(400).json({ 
                message: "Maximum location limit reached. Each village can contain a maximum of 15 locations." 
            });
        }
    } catch (countErr) {
        console.error("Error querying location count:", countErr);
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(500).json({ message: "Server error checking location limit." });
    }

    try {
        // Upload image if provided
        let imageUrl = null;
        if (req.file) {
            imageUrl = await uploadImage(req.file.path);
        }

        const volunteerId = req.user.role === "volunteer" ? req.user.id : null;

        // Save location
        const [result] = await db.query(
            "INSERT INTO locations (village_id, location_name, latitude, longitude, category, description, image_url, approved, volunteer_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [
                parseInt(village_id),
                location_name,
                parseFloat(latitude),
                parseFloat(longitude),
                category,
                description || null,
                imageUrl,
                approvedVal,
                volunteerId
            ]
        );

        return res.status(201).json({
            message: req.user.role === "admin" 
                ? "Location registered and approved successfully."
                : "Location submitted successfully. It is pending administrator review and approval.",
            locationId: result.insertId
        });
    } catch (err) {
        console.error("Error submitting location:", err);
        if (req.file) {
            try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(500).json({ message: "Server error submitting location." });
    }
}

// Edit a location (Admin only)
async function editLocation(req, res) {
    const { id } = req.params;
    const { location_name, category, description, latitude, longitude } = req.body;

    if (!location_name || !category || !latitude || !longitude) {
        return res.status(400).json({ message: "Location name, category, and coordinates are required." });
    }

    if (!VALID_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: "Invalid location category." });
    }

    try {
        const [result] = await db.query(
            "UPDATE locations SET location_name = ?, category = ?, description = ?, latitude = ?, longitude = ? WHERE id = ?",
            [
                location_name,
                category,
                description || null,
                parseFloat(latitude),
                parseFloat(longitude),
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Location not found." });
        }

        return res.json({ message: "Location updated successfully." });
    } catch (err) {
        console.error("Error updating location:", err);
        return res.status(500).json({ message: "Server error updating location." });
    }
}

// Approve/Reject a location (Admin only)
async function updateLocationStatus(req, res) {
    const { id } = req.params;
    const { action } = req.body; // 'approve' or 'reject'

    if (!action || !["approve", "reject"].includes(action)) {
        return res.status(400).json({ message: "Invalid action. Must be approve or reject." });
    }

    // Set approved value: 1 for approved, 2 for rejected
    const approvedVal = action === "approve" ? 1 : 2;

    try {
        const [result] = await db.query(
            "UPDATE locations SET approved = ? WHERE id = ?",
            [approvedVal, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Location not found." });
        }

        return res.json({ message: `Location ${action === "approve" ? "approved" : "rejected"} successfully.` });
    } catch (err) {
        console.error("Error updating location status:", err);
        return res.status(500).json({ message: "Server error updating location status." });
    }
}

// Delete a location (Admin only)
async function deleteLocation(req, res) {
    const { id } = req.params;

    try {
        const [result] = await db.query("DELETE FROM locations WHERE id = ?", [id]);
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Location not found." });
        }

        return res.json({ message: "Location deleted successfully." });
    } catch (err) {
        console.error("Error deleting location:", err);
        return res.status(500).json({ message: "Server error deleting location." });
    }
}

module.exports = {
    getApprovedLocations,
    getAllLocationsAdmin,
    getLocationById,
    checkDuplicateLocation,
    submitLocation,
    editLocation,
    updateLocationStatus,
    deleteLocation
};
