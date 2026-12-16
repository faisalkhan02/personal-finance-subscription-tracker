// Import React state management
import { useState } from "react";

// Import navigation components
import { Link, useNavigate } from "react-router-dom";

// Import authentication APIs
import {
    loginUser,
    registerUser,
    getError
} from "../services/api";

function Auth({ onLogin, isRegister = false }) {

    // Navigate between login and registration
    const navigate = useNavigate();

    // Store form input values
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    // Store error and success messages
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Control password visibility
    const [showPassword, setShowPassword] = useState(false);

    // Disable submit button during API requests
    const [loading, setLoading] = useState(false);


    // Update form fields dynamically
    const handleChange = (e) => {

        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };


    // Handle login and registration
    const handleSubmit = async (e) => {

        // Prevent browser page refresh
        e.preventDefault();

        setError("");
        setMessage("");

        // Validate registration passwords
        if (isRegister && form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {

            // Register a new user
            if (isRegister) {

                await registerUser({
                    name: form.name,
                    email: form.email,
                    password: form.password
                });

                // Clear sensitive form fields
                setForm({
                    name: "",
                    email: form.email,
                    password: "",
                    confirmPassword: ""
                });

                // Display registration success message
                setMessage("Account created successfully. Please sign in.");

                // Open login form
                navigate("/login");

            } else {

                // Send login credentials to the backend
                const response = await loginUser({
                    email: form.email,
                    password: form.password
                });

                // Pass user and token to App.jsx
                onLogin(response.data);

                // Open the dashboard
                navigate("/", { replace: true });
            }

        } catch (error) {

            // Display backend validation errors
            setError(getError(error));

        } finally {

            setLoading(false);
        }
    };


    // Clear messages when switching forms
    const resetForm = () => {

        setError("");
        setMessage("");
        setShowPassword(false);

        setForm({
            name: "",
            email: "",
            password: "",
            confirmPassword: ""
        });
    };


    return (

        <main className="min-h-screen flex items-center justify-center px-5 py-12">

            <div className="w-full max-w-md">

                {/* Website identity */}
                <div className="mb-8 text-center">

                    <div className="mx-auto mb-4 flex h-12 w-12 items-center
                        justify-center rounded-lg bg-indigo-800 text-2xl
                        font-semibold text-white">
                        ₹
                    </div>

                    <h1 className="text-xl font-semibold text-gray-900">
                        Personal Finance & Subscription Tracker
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Manage your money in one place.
                    </p>

                </div>

                {/* Authentication form card */}
                <div className="card p-6 sm:p-8">

                    <h2 className="text-2xl font-semibold text-gray-900">
                        {isRegister ? "Create account" : "Sign in"}
                    </h2>

                    <p className="mt-2 mb-6 text-sm text-gray-500">
                        {isRegister
                            ? "Enter your details to get started."
                            : "Enter your email and password to continue."}
                    </p>

                    {/* Display errors */}
                    {error && (
                        <p role="alert" className="error-message mb-4">
                            {error}
                        </p>
                    )}

                    {/* Display success message */}
                    {message && (
                        <p role="status" className="success-message mb-4">
                            {message}
                        </p>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Full name is required only for registration */}
                        {isRegister && (

                            <div>

                                <label htmlFor="name" className="label">
                                    Full name
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    className="input"
                                    placeholder="Enter your full name"
                                    value={form.name}
                                    onChange={handleChange}
                                    autoComplete="name"
                                    minLength={2}
                                    required
                                />

                            </div>
                        )}

                        {/* Email input */}
                        <div>

                            <label htmlFor="email" className="label">
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                className="input"
                                placeholder="Enter your email"
                                value={form.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />

                        </div>

                        {/* Password input */}
                        <div>

                            <label htmlFor="password" className="label">
                                Password
                            </label>

                            <div className="relative">

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    className="input pr-16"
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={handleChange}
                                    minLength={isRegister ? 8 : undefined}
                                    autoComplete={
                                        isRegister
                                            ? "new-password"
                                            : "current-password"
                                    }
                                    required
                                />

                                {/* Toggle password visibility */}
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2
                                        -translate-y-1/2 text-xs font-medium
                                        text-indigo-800"
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>

                            </div>

                        </div>

                        {/* Confirm password for registration */}
                        {isRegister && (

                            <div>

                                <label htmlFor="confirmPassword" className="label">
                                    Confirm password
                                </label>

                                <input
                                    id="confirmPassword"
                                    type={showPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    className="input"
                                    placeholder="Confirm your password"
                                    value={form.confirmPassword}
                                    onChange={handleChange}
                                    autoComplete="new-password"
                                    minLength={8}
                                    required
                                />

                            </div>
                        )}

                        {/* Submit button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full"
                        >
                            {loading
                                ? "Please wait..."
                                : isRegister
                                    ? "Create account"
                                    : "Sign in"}
                        </button>

                    </form>

                    {/* Switch between authentication forms */}
                    <p className="mt-6 text-center text-sm text-gray-500">

                        {isRegister
                            ? "Already have an account? "
                            : "Don't have an account? "}

                        <Link
                            to={isRegister ? "/login" : "/register"}
                            onClick={resetForm}
                            className="font-medium text-indigo-800 hover:underline"
                        >
                            {isRegister ? "Sign in" : "Register"}
                        </Link>

                    </p>

                </div>

            </div>

        </main>
    );
}

export default Auth;