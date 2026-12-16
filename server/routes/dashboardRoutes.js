// Load Express to create dashboard API routes
const express = require("express");

// Create a router object for dashboard APIs
const router = express.Router();

// Load authentication middleware to protect dashboard data
const protect = require("../middleware/authMiddleware");

// Load dashboard controller to calculate financial details
const {
    getDashboard
} = require("../controllers/dashboardController");


// ==================== AUTHENTICATION ====================

// Allow only authenticated users to access dashboard APIs
router.use(protect);


// ==================== DASHBOARD ROUTES ====================

// Fetch complete financial summary of the logged-in user
// Method: GET
// URL: /api/dashboard
router.get("/", getDashboard);


// Export the dashboard router to use it in server.js
module.exports = router;