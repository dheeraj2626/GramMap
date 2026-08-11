const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Volunteer submits a permission request (Registration)
async function requestPermission(req, res) {
    const { requester_name, requester_phone, requester_dept, requester_email, password } = req.body;

    if (!requester_name || !requester_phone || !requester_dept || !requester_email || !password) {
        return res.status(400).json({ message: "Name, phone number, department, email, and password are required." });
    }

    try {
        // Check if request already exists for this phone number or email that is pending or approved
        const [existing] = await db.query(
            "SELECT * FROM permission_requests WHERE (requester_phone = ? OR requester_email = ?) AND status IN ('PENDING', 'APPROVED')",
            [requester_phone, requester_email]
        );

        if (existing.length > 0) {
            const reqRecord = existing[0];
            if (reqRecord.status === "APPROVED") {
                return res.status(400).json({ 
                    message: "An approved volunteer account already exists with this email or phone.",
                    status: "APPROVED" 
                });
            } else {
                return res.status(400).json({ 
                    message: "A registration request is already pending for this email or phone.",
                    status: "PENDING"
                });
            }
        }

        // Clean up any rejected requests with same phone/email to avoid duplicate constraints on INSERT
        await db.query(
            "DELETE FROM permission_requests WHERE (requester_phone = ? OR requester_email = ?) AND status = 'REJECTED'",
            [requester_phone, requester_email]
        );

        // Hash the password
        const password_hash = await bcrypt.hash(password, 10);

        // Insert new request with department, email, and password hash
        await db.query(
            "INSERT INTO permission_requests (requester_name, requester_phone, requester_dept, requester_email, password_hash, status) VALUES (?, ?, ?, ?, ?, 'PENDING')",
            [requester_name, requester_phone, requester_dept, requester_email, password_hash]
        );

        return res.status(201).json({ 
            message: "Registration request submitted successfully. Waiting for administrator approval.", 
            status: "PENDING" 
        });
    } catch (err) {
        console.error("Error creating permission request:", err);
        return res.status(500).json({ message: "Server error submitting permission request." });
    }
}

// Admin gets all permission requests (Admin only)
async function getAllPermissions(req, res) {
    try {
        const [rows] = await db.query("SELECT * FROM permission_requests ORDER BY created_at DESC");
        return res.json(rows);
    } catch (err) {
        console.error("Error listing permission requests:", err);
        return res.status(500).json({ message: "Server error listing permission requests." });
    }
}

// Admin updates permission request status (Admin only)
async function updatePermissionStatus(req, res) {
    const { id } = req.params;
    const { status } = req.body; // 'APPROVED' or 'REJECTED'

    if (!status || !["APPROVED", "REJECTED"].includes(status)) {
        return res.status(400).json({ message: "Invalid status value. Must be APPROVED or REJECTED." });
    }

    try {
        const [result] = await db.query(
            "UPDATE permission_requests SET status = ? WHERE id = ?",
            [status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Permission request not found." });
        }

        return res.json({ message: `Permission request ${status.toLowerCase()} successfully.` });
    } catch (err) {
        console.error("Error updating permission request:", err);
        return res.status(500).json({ message: "Server error updating permission request." });
    }
}

// Volunteer checks permission status
async function checkPermissionStatus(req, res) {
    const { phone } = req.body;

    if (!phone) {
        return res.status(400).json({ message: "Phone number is required to check status." });
    }

    try {
        const [rows] = await db.query(
            "SELECT * FROM permission_requests WHERE requester_phone = ?",
            [phone]
        );

        if (rows.length === 0) {
            return res.json({ status: "NOT_FOUND", message: "No request found for this phone number." });
        }

        return res.json({
            status: rows[0].status,
            requester_name: rows[0].requester_name,
            requester_dept: rows[0].requester_dept,
            requester_phone: rows[0].requester_phone,
            requester_email: rows[0].requester_email
        });
    } catch (err) {
        console.error("Error checking permission status:", err);
        return res.status(500).json({ message: "Server error checking permission status." });
    }
}

// Volunteer Login
async function loginVolunteer(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {
        const [rows] = await db.query(
            "SELECT * FROM permission_requests WHERE requester_email = ?",
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const volunteer = rows[0];
        if (!volunteer.password_hash) {
            return res.status(400).json({ message: "Account has not been registered with a password. Please register first." });
        }

        const isMatch = await bcrypt.compare(password, volunteer.password_hash);
        if (!isMatch) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        if (volunteer.status === "PENDING") {
            return res.status(403).json({
                message: "Your registration request is still pending approval.",
                status: "PENDING"
            });
        }

        if (volunteer.status === "REJECTED") {
            return res.status(403).json({
                message: "Your registration request was rejected by the administrator.",
                status: "REJECTED"
            });
        }

        const token = jwt.sign(
            { 
                id: volunteer.id, 
                email: volunteer.requester_email, 
                name: volunteer.requester_name,
                role: "volunteer", 
                status: "APPROVED" 
            },
            process.env.JWT_SECRET || "supersecretkey",
            { expiresIn: "24h" }
        );

        return res.json({
            token,
            user: {
                id: volunteer.id,
                name: volunteer.requester_name,
                email: volunteer.requester_email,
                phone: volunteer.requester_phone,
                dept: volunteer.requester_dept,
                role: "volunteer",
                status: "APPROVED"
            }
        });
    } catch (err) {
        console.error("Error logging in volunteer:", err);
        return res.status(500).json({ message: "Server error logging in." });
    }
}

// Get current volunteer profile details
async function getCurrentVolunteer(req, res) {
    try {
        if (!req.user || req.user.role !== "volunteer") {
            return res.status(403).json({ message: "Access denied. Volunteer session required." });
        }

        const [rows] = await db.query(
            "SELECT id, requester_name, requester_phone, requester_dept, requester_email, status FROM permission_requests WHERE id = ?",
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Volunteer profile not found." });
        }

        const volunteer = rows[0];
        if (volunteer.status !== "APPROVED") {
            return res.status(403).json({ message: "Volunteer is not approved.", status: volunteer.status });
        }

        return res.json({
            user: {
                id: volunteer.id,
                name: volunteer.requester_name,
                email: volunteer.requester_email,
                phone: volunteer.requester_phone,
                dept: volunteer.requester_dept,
                role: "volunteer",
                status: volunteer.status
            }
        });
    } catch (err) {
        console.error("Error fetching current volunteer:", err);
        return res.status(500).json({ message: "Server error fetching volunteer details." });
    }
}

// Search volunteers by name
async function searchVolunteers(req, res) {
    const { name } = req.query;

    if (!name) {
        return res.status(400).json({ message: "Name query parameter is required." });
    }

    try {
        const [rows] = await db.query(
            "SELECT id, requester_name, requester_email, requester_dept FROM permission_requests WHERE requester_name LIKE ? AND status = 'APPROVED'",
            [`%${name}%`]
        );
        return res.json(rows);
    } catch (err) {
        console.error("Error searching volunteers:", err);
        return res.status(500).json({ message: "Server error searching volunteers." });
    }
}

// Get a volunteer's profile and their saved locations
async function getVolunteerProfileWithLocations(req, res) {
    const { id } = req.params;

    try {
        const [volunteers] = await db.query(
            "SELECT id, requester_name, requester_email, requester_dept FROM permission_requests WHERE id = ? AND status = 'APPROVED'",
            [id]
        );

        if (volunteers.length === 0) {
            return res.status(404).json({ message: "Volunteer not found or not approved." });
        }

        const volunteer = volunteers[0];

        const [locations] = await db.query(
            "SELECT l.*, v.village_name FROM locations l JOIN villages v ON l.village_id = v.id WHERE l.volunteer_id = ? AND l.approved = 1 ORDER BY l.created_at DESC",
            [id]
        );

        return res.json({
            volunteer,
            locations
        });
    } catch (err) {
        console.error("Error fetching volunteer profile and locations:", err);
        return res.status(500).json({ message: "Server error fetching volunteer details." });
    }
}

module.exports = {
    requestPermission,
    getAllPermissions,
    updatePermissionStatus,
    checkPermissionStatus,
    loginVolunteer,
    getCurrentVolunteer,
    searchVolunteers,
    getVolunteerProfileWithLocations
};
