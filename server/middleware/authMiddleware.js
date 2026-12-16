// Load JWT package to verify authentication tokens
const jwt = require("jsonwebtoken");

// Load User model to find the authenticated user
const User = require("../models/User");

// Create middleware to protect private API routes
const protect = async (req, res, next) => {

    // Get the authorization header from the request
    const authHeader = req.headers.authorization;

    // Check whether the authorization header contains a Bearer token
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Access denied. No token provided"
        });
    }

    // Extract the token from the authorization header
    const token = authHeader.slice(7).trim();

    try {

        // Verify the JWT token using the secret key
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        // Find the authenticated user using the decoded user ID
        // Exclude the password from the returned user data
        const user = await User.findById(decoded.id)
            .select("-password");

        // Check whether the user still exists in the database
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found"
            });
        }

        // Attach authenticated user details to the request
        req.user = user;

        // Pass the request to the next middleware or controller
        next();

    } catch (error) {

        // Handle expired authentication tokens
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token expired. Please login again"
            });
        }

        // Handle invalid authentication tokens
        if (
            error.name === "JsonWebTokenError" ||
            error.name === "NotBeforeError"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            });
        }

        // Handle unexpected server or database errors
        console.error("Authentication Error:", error.name);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Export middleware to use it in protected routes
module.exports = protect;