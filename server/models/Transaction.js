// Load Mongoose to create the transaction schema and model
const mongoose = require("mongoose");

// Define the structure of transaction documents
const transactionSchema = new mongoose.Schema({

    // Store the ID of the user who owns this transaction
    user: {

        // Store MongoDB ObjectId
        type: mongoose.Schema.Types.ObjectId,

        // Reference the User model
        ref: "User",

        // Every transaction must belong to a user
        required: true
    },

    // Store the transaction title
    title: {

        // Title must be a string
        type: String,

        // Transaction title is mandatory
        required: [true, "Transaction title is required"],

        // Remove unnecessary spaces
        trim: true,

        // Limit the title length
        maxlength: [100, "Title cannot exceed 100 characters"]
    },

    // Store the transaction amount in paise
    amount: {

        // Amount must be a number
        type: Number,

        // Amount is mandatory
        required: [true, "Amount is required"],

        // Prevent zero and negative amounts
        min: [1, "Amount must be greater than zero"],

        // Accept only safe integer amounts in paise
        validate: {
            validator: Number.isSafeInteger,
            message: "Amount must be a valid integer in paise"
        }
    },

    // Define whether the transaction is income or expense
    type: {

        // Transaction type must be a string
        type: String,

        // Transaction type is mandatory
        required: [true, "Transaction type is required"],

        // Allow only income and expense values
        enum: {
            values: ["income", "expense"],
            message: "Type must be income or expense"
        },

        // Convert transaction type to lowercase
        lowercase: true,

        // Remove unnecessary spaces
        trim: true
    },

    // Store the transaction category
    category: {

        // Category must be a string
        type: String,

        // Category is mandatory
        required: [true, "Category is required"],

        // Remove unnecessary spaces
        trim: true,

        // Limit the category length
        maxlength: [50, "Category cannot exceed 50 characters"]
    },

    // Store the date of the transaction
    date: {

        // Date must be a valid date
        type: Date,

        // Use the current date if no date is provided
        default: Date.now,

        // Ensure the transaction has a date
        required: true
    },

    // Store additional transaction information
    description: {

        // Description must be a string
        type: String,

        // Remove unnecessary spaces
        trim: true,

        // Keep description optional
        default: "",

        // Limit the description length
        maxlength: [500, "Description cannot exceed 500 characters"]
    }

}, {

    // Automatically generate createdAt and updatedAt fields
    timestamps: true

});

// Create an index to fetch user transactions efficiently
// Sort transactions by the latest date first when queried
transactionSchema.index({ user: 1, date: -1 });

// Create the Transaction model using the transaction schema
const Transaction = mongoose.model(
    "Transaction",
    transactionSchema
);

// Export the model to use it in controllers
module.exports = Transaction;