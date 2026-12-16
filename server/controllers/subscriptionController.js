// Load Subscription model to perform database operations
const Subscription = require("../models/Subscription");

// Load Mongoose to validate MongoDB ObjectIds
const mongoose = require("mongoose");


// ==================== HELPER FUNCTIONS ====================

// Convert subscription amount from rupees to paise
const convertToPaise = (amount) => {

    // Accept only numbers and strings
    if (typeof amount !== "number" && typeof amount !== "string") {
        return null;
    }

    // Convert amount into a trimmed string
    const value = String(amount).trim();

    // Allow only positive amounts with up to two decimal places
    if (!/^\d+(\.\d{1,2})?$/.test(value)) {
        return null;
    }

    // Separate rupees and decimal values
    const [rupees, decimal = ""] = value.split(".");

    // Convert the complete amount into paise
    const paise = Number(rupees) * 100 +
        Number(decimal.padEnd(2, "0"));

    // Reject invalid, zero or negative amounts
    if (!Number.isSafeInteger(paise) || paise <= 0) {
        return null;
    }

    // Return the converted amount
    return paise;
};


// Format subscription data before sending it to the frontend
const formatSubscription = (subscription) => {

    // Convert Mongoose document into a JavaScript object
    const data = subscription.toObject();

    // Convert stored paise back into rupees
    data.amount = data.amount / 100;

    // Return formatted subscription data
    return data;
};


// Check whether the provided date is valid
const isValidDate = (date) => {

    // Accept only YYYY-MM-DD date format
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
        return false;
    }

    // Convert the string into a JavaScript date
    const parsedDate = new Date(date);

    // Check whether the calendar date is valid
    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
};


// Validate subscription details before saving or updating
const validateSubscription = (body) => {

    // Extract subscription details from the request body
    const {
        name,
        amount,
        category,
        billingCycle,
        startDate,
        nextRenewalDate,
        status,
        description
    } = body || {};

    // Check required text fields
    if (
        typeof name !== "string" || !name.trim() ||
        typeof category !== "string" || !category.trim() ||
        typeof billingCycle !== "string" || !billingCycle.trim()
    ) {
        return "Name, category and billing cycle are required";
    }

    // Validate subscription amount
    if (convertToPaise(amount) === null) {
        return "Enter a valid positive subscription amount";
    }

    // Allow only monthly and yearly billing cycles
    if (
        !["monthly", "yearly"].includes(
            billingCycle.trim().toLowerCase()
        )
    ) {
        return "Billing cycle must be monthly or yearly";
    }

    // Validate subscription starting date
    if (!isValidDate(startDate)) {
        return "Enter a valid start date in YYYY-MM-DD format";
    }

    // Validate the next renewal date
    if (!isValidDate(nextRenewalDate)) {
        return "Enter a valid renewal date in YYYY-MM-DD format";
    }

    // Ensure renewal date is after the starting date
    if (new Date(nextRenewalDate) <= new Date(startDate)) {
        return "Renewal date must be after the start date";
    }

    // Validate subscription status if provided
    if (
        status !== undefined &&
        (
            typeof status !== "string" ||
            !["active", "cancelled"].includes(
                status.trim().toLowerCase()
            )
        )
    ) {
        return "Status must be active or cancelled";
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
    console.error("Subscription Error:", error.message);

    // Send a generic server error response
    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};


// ==================== CREATE SUBSCRIPTION ====================

// Add a new subscription for the authenticated user
const addSubscription = async (req, res) => {

    try {

        // Validate incoming subscription details
        const errorMessage = validateSubscription(req.body);

        // Return error if validation fails
        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage
            });
        }

        // Extract subscription details
        const {
            name,
            amount,
            category,
            billingCycle,
            startDate,
            nextRenewalDate,
            status,
            description
        } = req.body;

        // Create and save the subscription in MongoDB
        const subscription = await Subscription.create({

            // Get user ID from authentication middleware
            user: req.user._id,

            // Store subscription name
            name: name.trim(),

            // Convert rupees into paise
            amount: convertToPaise(amount),

            // Store subscription category
            category: category.trim(),

            // Store monthly or yearly billing cycle
            billingCycle: billingCycle.trim().toLowerCase(),

            // Store subscription starting date
            startDate: startDate,

            // Store upcoming payment date
            nextRenewalDate: nextRenewalDate,

            // Set active status by default
            status: status
                ? status.trim().toLowerCase()
                : "active",

            // Store optional description
            description: description || ""
        });

        // Send successful creation response
        return res.status(201).json({
            success: true,
            message: "Subscription added successfully",
            subscription: formatSubscription(subscription)
        });

    } catch (error) {

        // Handle subscription creation errors
        return handleError(res, error);
    }
};


// ==================== READ SUBSCRIPTIONS ====================

// Fetch all subscriptions of the logged-in user
const getSubscriptions = async (req, res) => {

    try {

        // Find subscriptions belonging to the current user
        const subscriptions = await Subscription.find({
            user: req.user._id
        })

        // Display nearest renewal dates first
        .sort({ nextRenewalDate: 1 });

        // Convert subscription amounts into rupees
        const formattedSubscriptions = subscriptions.map(
            formatSubscription
        );

        // Send subscription list to the frontend
        return res.status(200).json({

            success: true,

            message: "Subscriptions fetched successfully",

            // Return total number of subscriptions
            count: subscriptions.length,

            // Return formatted subscription records
            subscriptions: formattedSubscriptions
        });

    } catch (error) {

        // Handle subscription fetching errors
        return handleError(res, error);
    }
};


// ==================== UPDATE SUBSCRIPTION ====================

// Update an existing subscription
const updateSubscription = async (req, res) => {

    try {

        // Get subscription ID from the URL
        const subscriptionId = req.params.id;

        // Validate MongoDB subscription ID
        if (!mongoose.isObjectIdOrHexString(subscriptionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
        }

        // Validate updated subscription details
        const errorMessage = validateSubscription(req.body);

        // Return error if validation fails
        if (errorMessage) {
            return res.status(400).json({
                success: false,
                message: errorMessage
            });
        }

        // Extract updated subscription details
        const {
            name,
            amount,
            category,
            billingCycle,
            startDate,
            nextRenewalDate,
            status,
            description
        } = req.body;

        // Prepare only the fields allowed for updates
        const updatedData = {

            // Update subscription name
            name: name.trim(),

            // Convert updated amount into paise
            amount: convertToPaise(amount),

            // Update subscription category
            category: category.trim(),

            // Update billing cycle
            billingCycle: billingCycle.trim().toLowerCase(),

            // Update subscription starting date
            startDate: startDate,

            // Update renewal date
            nextRenewalDate: nextRenewalDate
        };

        // Update status only when provided
        if (status !== undefined) {
            updatedData.status = status.trim().toLowerCase();
        }

        // Update description only when provided
        if (description !== undefined) {
            updatedData.description = description;
        }

        // Find and update the authenticated user's subscription
        const subscription = await Subscription.findOneAndUpdate(

            // Match subscription ID and user ID
            {
                _id: subscriptionId,
                user: req.user._id
            },

            // Apply updated subscription details
            {
                $set: updatedData
            },

            // Return updated document and validate schema rules
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        // Check whether the subscription exists
        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "Subscription not found"
            });
        }

        // Send successful update response
        return res.status(200).json({
            success: true,
            message: "Subscription updated successfully",
            subscription: formatSubscription(subscription)
        });

    } catch (error) {

        // Handle subscription update errors
        return handleError(res, error);
    }
};


// ==================== DELETE SUBSCRIPTION ====================

// Delete a subscription of the authenticated user
const deleteSubscription = async (req, res) => {

    try {

        // Get subscription ID from the URL
        const subscriptionId = req.params.id;

        // Validate MongoDB subscription ID
        if (!mongoose.isObjectIdOrHexString(subscriptionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid subscription ID"
            });
        }

        // Delete only the authenticated user's subscription
        const subscription = await Subscription.findOneAndDelete({

            // Match subscription ID
            _id: subscriptionId,

            // Verify subscription ownership
            user: req.user._id
        });

        // Check whether the subscription exists
        if (!subscription) {
            return res.status(404).json({
                success: false,
                message: "Subscription not found"
            });
        }

        // Send successful deletion response
        return res.status(200).json({
            success: true,
            message: "Subscription deleted successfully"
        });

    } catch (error) {

        // Handle subscription deletion errors
        return handleError(res, error);
    }
};


// ==================== EXPORT CONTROLLERS ====================

// Export all subscription CRUD functions
module.exports = {
    addSubscription,
    getSubscriptions,
    updateSubscription,
    deleteSubscription
};