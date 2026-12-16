// Load the User model to perform database operations
const User = require("../models/User");

// Load bcryptjs to hash user passwords
const bcrypt = require("bcryptjs");

// Load JSON Web Token to generate authentication tokens
const jwt = require("jsonwebtoken");

// Create an asynchronous function for user registration
const registerUser = async (req, res) => {

    try {

        // Extract user details from the request body
        const { name, email, password } = req.body || {};

        // Check whether all required fields are provided
        if (
            typeof name !== "string" || !name.trim() ||
            typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Check the minimum password length
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Prevent bcrypt from silently truncating long passwords
        if (Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                success: false,
                message: "Password cannot exceed 72 bytes"
            });
        }

        // Remove extra spaces and convert email to lowercase
        const normalizedEmail = email.trim().toLowerCase();

        // Check whether the email already exists in MongoDB
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        // Prevent duplicate user registration
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        // Generate a password hash using 12 salt rounds
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create and save a new user in MongoDB Atlas
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        // Send a successful registration response
        // Never send the password hash to the frontend
        return res.status(201).json({
            success: true,
            message: "User registered successfully",

            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        // Handle duplicate email database errors
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        // Handle Mongoose schema validation errors
        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: Object.values(error.errors)[0].message
            });
        }

        // Display the error in the backend terminal
        console.error("Registration Error:", error.message);

        // Send a generic server error response
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Create an asynchronous function for user login
const loginUser = async (req, res) => {

    try {

        // Extract email and password from the request body
        const { email, password } = req.body || {};

        // Validate email and password before database operation
        if (
            typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password.trim() ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email and password"
            });
        }

        // Remove extra spaces and convert email to lowercase
        const normalizedEmail = email.trim().toLowerCase();

        // Find the registered user in MongoDB
        // Include password because select is false in User.js
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        // Check whether the user exists
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare entered password with stored password hash
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        // Return an error if password is incorrect
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate JWT token for the authenticated user
        const token = jwt.sign(

            // Store user ID inside the token
            { id: user._id },

            // Get JWT secret key from .env
            process.env.JWT_SECRET,

            // Set token expiration time
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        // Send successful login response
        return res.status(200).json({
            success: true,
            message: "Login successful",

            // Send JWT token to the frontend
            token: token,

            // Send user details without password
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {

        // Display the error type in the backend terminal
        console.error("Login Error:", error.name);

        // Send internal server error response
        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Export both registration and login controllers
module.exports = { registerUser, loginUser };
