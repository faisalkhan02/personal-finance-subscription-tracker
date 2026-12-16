// Load mongoose to create a database schema and model
const mongoose = require("mongoose");

// Create a schema to define the structure of user data
const userSchema = new mongoose.Schema({

    // Store the full name of the user
    name: {

        // Name must be a string
        type: String,

        // Name is mandatory for registration
        required: [true, "Name is required"],

        // Remove extra spaces from both ends
        trim: true,

        // Name must contain at least 2 characters
        minlength: [2, "Name must be at least 2 characters"]
    },

    // Store the email address of the user
    email: {

        // Email must be a string
        type: String,

        // Email is mandatory for registration
        required: [true, "Email is required"],

        // Create a unique index to prevent duplicate emails
        unique: true,

        // Convert email into lowercase
        lowercase: true,

        // Remove extra spaces from both ends
        trim: true,

        // Check the basic email format
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email address"]
    },

    // Store the hashed password of the user
    password: {

        // Password hash must be a string
        type: String,

        // Password is mandatory for registration
        required: [true, "Password is required"],

        // Exclude password from database queries by default
        select: false
    }

}, {

    // Automatically create createdAt and updatedAt fields
    timestamps: true

});

// Create the User model using the user schema
const User = mongoose.model("User", userSchema);

// Export the User model for use in other files
module.exports = User;