// Load Mongoose to connect Node.js with MongoDB
const mongoose = require("mongoose");

// Create an asynchronous function for database connection
const connectDB = async () => {

    try {

        // Connect to MongoDB using the URL stored in .env
        const conn = await mongoose.connect(process.env.MONGO_URI);

        // Display a success message with the database host
        console.log(`MongoDB Connected: ${conn.connection.host}`);

        // Display the connected database name
        console.log(`Database Name: ${conn.connection.name}`);

    } catch (error) {

        // Display the database connection error
        console.error(`MongoDB Connection Error: ${error.message}`);

        // Stop the application if the database connection fails
        process.exit(1);

    }
};

// Export the function to use it in server.js
module.exports = connectDB;