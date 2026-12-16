// Load Express to create subscription API routes
const express = require("express");

// Create a router object for subscription APIs
const router = express.Router();

// Load authentication middleware to protect private routes
const protect = require("../middleware/authMiddleware");

// Load all subscription CRUD functions from the controller
const {
    addSubscription,
    getSubscriptions,
    updateSubscription,
    deleteSubscription
} = require("../controllers/subscriptionController");


// ==================== AUTHENTICATION ====================

// Apply JWT authentication to all subscription routes
// Only authenticated users can access these APIs
router.use(protect);


// ==================== SUBSCRIPTION ROUTES ====================

// CREATE: Add a new subscription
// Method: POST
// URL: /api/subscriptions
router.post("/", addSubscription);


// READ: Fetch all subscriptions of the logged-in user
// Method: GET
// URL: /api/subscriptions
router.get("/", getSubscriptions);


// UPDATE: Edit subscription details or change status
// Method: PUT
// URL: /api/subscriptions/:id
router.put("/:id", updateSubscription);


// DELETE: Remove an existing subscription
// Method: DELETE
// URL: /api/subscriptions/:id
router.delete("/:id", deleteSubscription);


// Export the subscription router to use it in server.js
module.exports = router;