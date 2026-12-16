// Load Mongoose to create the subscription schema and model
const mongoose = require("mongoose");

// Define the structure of subscription documents
const subscriptionSchema = new mongoose.Schema({

    // Store the ID of the subscription owner
    user: {

        // Store MongoDB ObjectId
        type: mongoose.Schema.Types.ObjectId,

        // Reference the User model
        ref: "User",

        // Every subscription must belong to a user
        required: true
    },

    // Store the subscription service name
    name: {

        // Subscription name must be a string
        type: String,

        // Subscription name is mandatory
        required: [true, "Subscription name is required"],

        // Remove unnecessary spaces
        trim: true,

        // Limit subscription name length
        maxlength: [100, "Name cannot exceed 100 characters"]
    },

    // Store subscription cost in paise
    amount: {

        // Amount must be a number
        type: Number,

        // Subscription amount is mandatory
        required: [true, "Subscription amount is required"],

        // Prevent zero and negative amounts
        min: [1, "Amount must be greater than zero"],

        // Allow only safe integer amounts in paise
        validate: {
            validator: Number.isSafeInteger,
            message: "Amount must be a valid integer in paise"
        }
    },

    // Store the subscription category
    category: {

        // Category must be a string
        type: String,

        // Category is mandatory
        required: [true, "Category is required"],

        // Remove extra spaces
        trim: true,

        // Limit category length
        maxlength: [50, "Category cannot exceed 50 characters"]
    },

    // Define how frequently the subscription is billed
    billingCycle: {

        // Billing cycle must be a string
        type: String,

        // Billing cycle is mandatory
        required: [true, "Billing cycle is required"],

        // Allow only monthly and yearly subscriptions
        enum: {
            values: ["monthly", "yearly"],
            message: "Billing cycle must be monthly or yearly"
        },

        // Convert billing cycle into lowercase
        lowercase: true,

        // Remove unnecessary spaces
        trim: true
    },

    // Store the subscription starting date
    startDate: {

        // Store a valid date
        type: Date,

        // Starting date is mandatory
        required: [true, "Start date is required"]
    },

    // Store the next subscription payment date
    nextRenewalDate: {

        // Store a valid renewal date
        type: Date,

        // Renewal date is mandatory
        required: [true, "Next renewal date is required"]
    },

    // Store the current subscription status
    status: {

        // Status must be a string
        type: String,

        // Allow only active and cancelled subscriptions
        enum: {
            values: ["active", "cancelled"],
            message: "Status must be active or cancelled"
        },

        // Set new subscriptions as active by default
        default: "active",

        // Ensure every subscription has a status
        required: true,

        // Convert status into lowercase
        lowercase: true,

        // Remove unnecessary spaces
        trim: true
    },

    // Store additional subscription information
    description: {

        // Description must be a string
        type: String,

        // Remove unnecessary spaces
        trim: true,

        // Keep description optional
        default: "",

        // Limit description length
        maxlength: [500, "Description cannot exceed 500 characters"]
    }

}, {

    // Automatically generate createdAt and updatedAt fields
    timestamps: true
});


// Create an index for faster user-specific renewal queries
subscriptionSchema.index({
    user: 1,
    status: 1,
    nextRenewalDate: 1
});


// Create the Subscription model using the schema
const Subscription = mongoose.model(
    "Subscription",
    subscriptionSchema
);


// Export the model to use it in controllers
module.exports = Subscription;