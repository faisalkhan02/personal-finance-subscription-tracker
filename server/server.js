// Load Express to create the backend server
const express = require("express");

// Load CORS for frontend and backend communication
const cors = require("cors");

// Load dotenv to access environment variables
const dotenv = require("dotenv");

// Load environment variables from .env file
dotenv.config();

// Load MongoDB database connection function
const connectDB = require("./config/db");

// Load authentication routes
const authRoutes = require("./routes/authRoutes");

// Load transaction routes
const transactionRoutes = require("./routes/transactionRoutes");

// Load subscription routes
const subscriptionRoutes = require("./routes/subscriptionRoutes");

// Load dashboard routes
const dashboardRoutes = require("./routes/dashboardRoutes");

// Create Express application
const app = express();

// Define server port
const PORT = process.env.PORT || 5000;

// ==================== MIDDLEWARE ====================

// Only the local Vite server needs cross-origin access.
if (process.env.NODE_ENV !== "production") {
    app.use(cors({ origin: "http://localhost:5173" }));
}

// Convert incoming JSON data into JavaScript objects
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ==================== API ROUTES ====================

// Authentication APIs for registration, login and profile
app.use("/api/auth", authRoutes);

// Transaction APIs for income and expense management
app.use("/api/transactions", transactionRoutes);

// Subscription APIs for subscription management
app.use("/api/subscriptions", subscriptionRoutes);

// Dashboard APIs for financial calculations
app.use("/api/dashboard", dashboardRoutes);

// Serve the React build and support direct browser navigation on Render.
if (process.env.NODE_ENV === "production") {
    const path = require("node:path");
    const dist = path.join(__dirname, "../client/dist");

    // Serve compiled CSS, JavaScript and other assets.
    app.use(express.static(dist));

    // Return index.html only for React routes so unknown APIs still return 404.
    app.get(["/", "/login", "/register", "/transactions", "/subscriptions"], (req, res) => {
        res.sendFile(path.join(dist, "index.html"));
    });
}

// ==================== HOME ROUTE ====================

// Check whether the backend server is running
app.get("/", (req, res) => {

    // Send server status to the client
    res.status(200).json({
        success: true,
        message: "Personal Finance & Subscription Tracker API is running"
    });

});

// ==================== ERROR HANDLING ====================

// Handle requests to undefined API endpoints
app.use((req, res) => {

    res.status(404).json({
        success: false,
        message: "API route not found"
    });

});

// Handle unexpected application errors
app.use((err, req, res, next) => {

    // Display error details in the backend terminal
    console.error("Server Error:", err.message);

    // Handle invalid JSON request data
    if (err.status === 400) {
        return res.status(400).json({
            success: false,
            message: "Invalid request data"
        });
    }

    // Send a generic error response
    res.status(500).json({
        success: false,
        message: "Internal server error"
    });

});

// ==================== START SERVER ====================

// Connect to MongoDB Atlas before starting the server
connectDB().then(() => {

    // Start the Express server
    app.listen(PORT, "0.0.0.0", () => {

        // Display the server URL in the terminal
        console.log(`Server is running on http://localhost:${PORT}`);

    });

});