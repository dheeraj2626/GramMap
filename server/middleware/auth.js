const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ message: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || "supersecretkey");
        
        // Backward compatibility: if token has username, it is an admin token
        if (decoded.username && !decoded.role) {
            decoded.role = "admin";
        }
        
        req.user = decoded;
        
        // Backward compatibility for existing code that checks req.admin
        if (decoded.role === "admin") {
            req.admin = decoded;
        }
        next();
    } catch (ex) {
        return res.status(403).json({ message: "Invalid or expired token." });
    }
};

auth.adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({ message: "Access denied. Administrator privileges required." });
    }
    next();
};

module.exports = auth;
