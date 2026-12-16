// Load Express to create API routes
const express = require("express");

// Create a router object to manage authentication routes
const router = express.Router();
// Load authentication middleware to protect private routes
const protect = require("../middleware/authMiddleware");

// Load registration and login functions from authController
const {
    registerUser,
    loginUser
} = require("../controllers/authController");

// Create POST API for new user registration
router.post("/register", registerUser);

// Create POST API for existing user login
router.post("/login", loginUser);

// Create a protected API to get logged-in user details
router.get("/profile", protect, (req, res) => {

    // Return authenticated user information
    res.status(200).json({

        success: true,

        message: "Profile fetched successfully",

        // Get user details from authentication middleware
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email
        }
    });

});

// Export the router to use it in server.js
module.exports = router;