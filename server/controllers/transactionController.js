// Load the Transaction model for database operations
const Transaction = require("../models/Transaction");

// Load Mongoose to validate MongoDB ObjectIds
const mongoose = require("mongoose");


// ==================== HELPER FUNCTIONS ====================

// Convert rupees into paise before saving to MongoDB
const convertToPaise = (amount) => {

    // Accept only numbers and strings
    if (typeof amount !== "number" && typeof amount !== "string") {
        return null;
    }

    // Convert amount into a trimmed string
    const value = String(amount).trim();

    // Allow positive amounts with up to two decimal places
    if (!/^\d+(\.\d{1,2})?$/.test(value)) {
        return null;
    }

    // Separate rupees and decimal values
    const [rupees, decimal = ""] = value.split(".");

    // Convert the complete amount into paise
    const paise = Number(rupees) * 100 +
        Number(decimal.padEnd(2, "0"));

    // Reject zero, negative or unsafe amounts
    if (!Number.isSafeInteger(paise) || paise <= 0) {
        return null;
    }

    // Return the converted amount
    return paise;
};


// Convert database transaction into frontend-friendly format
const formatTransaction = (transaction) => {

    // Convert Mongoose document into a JavaScript object
    const data = transaction.toObject();

    // Convert paise back into rupees
    data.amount = data.amount / 100;

    // Return formatted transaction
    return data;
};


// Validate transaction fields before creating or updating
const validateTransaction = (body) => {

    // Extract transaction details from request body
    const {
        title,
        amount,
        type,
        category,
        date,
        description
    } = body || {};

    // Check required text fields
    if (
        typeof title !== "string" || !title.trim() ||
        typeof category !== "string" || !category.trim() ||
        typeof type !== "string" || !type.trim()
    ) {
        return "Title, category and type are required";
    }

    // Allow only income and expense
    if (!["income", "expense"].includes(type.trim().toLowerCase())) {
        return "Type must be income or expense";
    }

    // Validate transaction amount
    if (convertToPaise(amount) === null) {
        return "Enter a valid positive amount with up to 2 decimal places";
    }

    // Validate date if provided
    if (date !== undefined) {

        // Accept only YYYY-MM-DD format
        if (
            typeof date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(date)
        ) {
            return "Date must be in YYYY-MM-DD format";
        }

        // Check whether the calendar date is valid
        const parsedDate = new Date(date);

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== date
        ) {
            return "Invalid transaction date";
        }
    }

    // Validate optional description
    if (
        description !== undefined &&
        typeof description !== "string"
    ) {
        return "Description must be a string";
    }

    // Return null when all fields are valid
    return null;
};


// Handle common database and validation errors
const handleError = (res, error) => {

    // Handle Mongoose schema validation errors
    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: Object.values(error.errors)[0].message
        });
    }

    // Display unexpected errors in the backend terminal
    console.error("Transaction Error:", error.message);

    // Send a generic error response
    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};


// ==================== CREATE TRANSACTION ====================

// Create a new income or expense transaction
const addTransaction = async (req, res) => {

    try {

        // Validate incoming transaction details
        const errorMessage = validateTransaction(req.body);

        // Return error if validation fails
        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage
            });
        }

        // Extract transaction details from request body
        const {
            title,
            amount,
            type,
            category,
            date,
            description
        } = req.body;

        // Create and save transaction in MongoDB
        const transaction = await Transaction.create({

            // Get user ID from JWT authentication middleware
            user: req.user._id,

            // Store transaction title
            title: title.trim(),

            // Convert rupees into paise
            amount: convertToPaise(amount),

            // Store income or expense
            type: type.trim().toLowerCase(),

            // Store transaction category
            category: category.trim(),

            // Use provided date or current date
            date: date || new Date(),

            // Store optional description
            description: description || ""
        });

        // Send successful transaction creation response
        return res.status(201).json({
            success: true,
            message: "Transaction added successfully",
            transaction: formatTransaction(transaction)
        });

    } catch (error) {

        // Handle transaction creation errors
        return handleError(res, error);
    }
};


// ==================== READ TRANSACTIONS ====================

// Get all transactions of the logged-in user
const getTransactions = async (req, res) => {

    try {

        // Find transactions belonging to the authenticated user
        const transactions = await Transaction.find({
            user: req.user._id
        })

        // Display latest transactions first
        .sort({ date: -1, createdAt: -1 });

        // Convert all transaction amounts into rupees
        const formattedTransactions = transactions.map(
            formatTransaction
        );

        // Send all transactions to the frontend
        return res.status(200).json({
            success: true,
            message: "Transactions fetched successfully",

            // Return total number of transactions
            count: transactions.length,

            // Return formatted transaction list
            transactions: formattedTransactions
        });

    } catch (error) {

        // Handle transaction fetching errors
        return handleError(res, error);
    }
};


// ==================== UPDATE TRANSACTION ====================

// Update an existing transaction
const updateTransaction = async (req, res) => {

    try {

        // Get transaction ID from the URL
        const transactionId = req.params.id;

        // Validate MongoDB transaction ID
        if (!mongoose.isObjectIdOrHexString(transactionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID"
            });
        }

        // Validate updated transaction details
        const errorMessage = validateTransaction(req.body);

        // Return error if validation fails
        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage
            });
        }

        // Extract updated transaction details
        const {
            title,
            amount,
            type,
            category,
            date,
            description
        } = req.body;

        // Prepare only the fields allowed for updates
        const updatedData = {
            title: title.trim(),
            amount: convertToPaise(amount),
            type: type.trim().toLowerCase(),
            category: category.trim()
        };

        // Update date only when provided
        if (date !== undefined) {
            updatedData.date = date;
        }

        // Update description only when provided
        if (description !== undefined) {
            updatedData.description = description;
        }

        // Find and update only the logged-in user's transaction
        const transaction = await Transaction.findOneAndUpdate(

            // Match transaction ID and authenticated user ID
            {
                _id: transactionId,
                user: req.user._id
            },

            // Apply the updated transaction details
            {
                $set: updatedData
            },

            // Return updated document and validate schema rules
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        // Check whether the transaction exists
        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        // Send successful update response
        return res.status(200).json({
            success: true,
            message: "Transaction updated successfully",
            transaction: formatTransaction(transaction)
        });

    } catch (error) {

        // Handle transaction update errors
        return handleError(res, error);
    }
};


// ==================== DELETE TRANSACTION ====================

// Delete a transaction belonging to the logged-in user
const deleteTransaction = async (req, res) => {

    try {

        // Get transaction ID from the URL
        const transactionId = req.params.id;

        // Check whether transaction ID is valid
        if (!mongoose.isObjectIdOrHexString(transactionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction ID"
            });
        }

        // Find and delete only the authenticated user's transaction
        const transaction = await Transaction.findOneAndDelete({
            _id: transactionId,
            user: req.user._id
        });

        // Check whether the transaction exists
        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        // Send successful deletion response
        return res.status(200).json({
            success: true,
            message: "Transaction deleted successfully"
        });

    } catch (error) {

        // Handle transaction deletion errors
        return handleError(res, error);
    }
};


// ==================== EXPORT CONTROLLERS ====================

// Export all CRUD functions for transaction routes
module.exports = {
    addTransaction,
    getTransactions,
    updateTransaction,
    deleteTransaction
};