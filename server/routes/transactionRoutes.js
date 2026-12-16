// Load Express to create transaction API routes
const express = require("express");

// Create a router object
const router = express.Router();

// Load authentication middleware to protect transaction APIs
const protect = require("../middleware/authMiddleware");

// Load all CRUD functions from the transaction controller
const {
    addTransaction,
    getTransactions,
    updateTransaction,
    deleteTransaction
} = require("../controllers/transactionController");


// ==================== AUTHENTICATION ====================

// Protect all transaction routes using JWT authentication
// Only logged-in users can access these APIs
router.use(protect);


// ==================== TRANSACTION ROUTES ====================

// CREATE: Add a new income or expense transaction
// Method: POST
// URL: /api/transactions
router.post("/", addTransaction);


// READ: Fetch all transactions of the logged-in user
// Method: GET
// URL: /api/transactions
router.get("/", getTransactions);


// UPDATE: Edit an existing transaction using its ID
// Method: PUT
// URL: /api/transactions/:id
router.put("/:id", updateTransaction);


// DELETE: Remove an existing transaction using its ID
// Method: DELETE
// URL: /api/transactions/:id
router.delete("/:id", deleteTransaction);


// Export the router to use it in server.js
module.exports = router;