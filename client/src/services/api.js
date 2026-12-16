// Import Axios for HTTP requests
import axios from "axios";

// Create a common Axios instance
const api = axios.create({

    // Use the same server for the website and API in production.
    baseURL: import.meta.env.PROD ? "/api" : import.meta.env.VITE_API_URL,

    // Set request timeout to 15 seconds
    timeout: 15000
});


// ==================== REQUEST INTERCEPTOR ====================

// Automatically attach the JWT token to protected requests
api.interceptors.request.use((config) => {

    // Read token from browser session storage
    const token = sessionStorage.getItem("token");

    // Identify public authentication endpoints
    const isPublic =
        config.url === "/auth/login" ||
        config.url === "/auth/register";

    // Attach token only to protected APIs
    if (token && !isPublic) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});


// ==================== RESPONSE INTERCEPTOR ====================

// Handle expired or invalid authentication tokens
api.interceptors.response.use(

    // Return successful responses
    (response) => response,

    // Handle failed requests
    (error) => {

        // Check whether this was a protected request
        const sentToken = error.config?.headers?.Authorization;

        // Read the current session token
        const token = sessionStorage.getItem("token");

        // Clear the session if the current token is invalid
        if (
            error.response?.status === 401 &&
            token &&
            sentToken === `Bearer ${token}`
        ) {
            sessionStorage.removeItem("token");

            // Notify the React application about session expiry
            window.dispatchEvent(new Event("sessionExpired"));
        }

        // Forward the error to the component
        return Promise.reject(error);
    }
);


// ==================== AUTHENTICATION APIs ====================

// Register a new user
export const registerUser = (data) =>
    api.post("/auth/register", data);

// Login an existing user
export const loginUser = (data) =>
    api.post("/auth/login", data);

// Fetch authenticated user details
export const getProfile = () =>
    api.get("/auth/profile");


// ==================== TRANSACTION APIs ====================

// Create a new transaction
export const addTransaction = (data) =>
    api.post("/transactions", data);

// Fetch all transactions
export const getTransactions = () =>
    api.get("/transactions");

// Update an existing transaction
export const updateTransaction = (id, data) =>
    api.put(`/transactions/${id}`, data);

// Delete a transaction
export const deleteTransaction = (id) =>
    api.delete(`/transactions/${id}`);


// ==================== SUBSCRIPTION APIs ====================

// Create a new subscription
export const addSubscription = (data) =>
    api.post("/subscriptions", data);

// Fetch all subscriptions
export const getSubscriptions = () =>
    api.get("/subscriptions");

// Update an existing subscription
export const updateSubscription = (id, data) =>
    api.put(`/subscriptions/${id}`, data);

// Delete a subscription
export const deleteSubscription = (id) =>
    api.delete(`/subscriptions/${id}`);


// ==================== DASHBOARD API ====================

// Fetch financial dashboard details
export const getDashboard = () =>
    api.get("/dashboard");


// ==================== HELPER FUNCTIONS ====================

// Convert numbers into Indian currency format
export const formatCurrency = (amount) => {

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(amount ?? 0);
};


// Convert database dates into readable dates
export const formatDate = (date) => {

    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC"
    });
};


// Get today's date using Indian Standard Time
export const getToday = () => {

    const date = new Date(Date.now() + 330 * 60000);

    return date.toISOString().slice(0, 10);
};


// Extract error message from the backend response
export const getError = (error) => {

    return error.response?.data?.message ||
        "Unable to complete the request. Please try again.";
};