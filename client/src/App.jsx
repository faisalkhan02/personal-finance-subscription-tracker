// Import React hooks
import { useCallback, useEffect, useState } from "react";

// Import React Router components
import {
    Routes,
    Route,
    Navigate,
    useLocation
} from "react-router-dom";

// Import website components
import Auth from "./components/Auth";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Transactions from "./components/Transactions";
import Subscriptions from "./components/Subscriptions";
import Footer from "./components/Footer";

// Import backend API functions
import {
    getProfile,
    getDashboard,
    getTransactions,
    getSubscriptions,
    getError
} from "./services/api";

// Import additional styling
import "./App.css";


function App() {

    // Get the current page location
    const location = useLocation();


    // ================= STATE MANAGEMENT =================

    // Store authenticated user details
    const [user, setUser] = useState(null);

    // Store dashboard information
    const [dashboard, setDashboard] = useState(null);

    // Store all transaction records
    const [transactions, setTransactions] = useState([]);

    // Store all subscription records
    const [subscriptions, setSubscriptions] = useState([]);

    // Track authentication verification
    const [checkingAuth, setCheckingAuth] = useState(true);

    // Track API loading state
    const [loading, setLoading] = useState(false);

    // Store API errors
    const [error, setError] = useState("");

    // Store authentication errors
    const [authError, setAuthError] = useState("");


    // ================= SCROLL MANAGEMENT =================

    // Scroll to the top when the user changes pages
    useEffect(() => {

        window.scrollTo({
            top: 0,
            left: 0,
            behavior: "instant"
        });

    }, [location.pathname]);


    // ================= LOGOUT =================

    // Clear the current user session
    const handleLogout = useCallback(() => {

        // Remove JWT token from session storage
        sessionStorage.removeItem("token");

        // Remove logged-in user details
        setUser(null);

        // Clear financial information
        setDashboard(null);
        setTransactions([]);
        setSubscriptions([]);

        // Reset application states
        setError("");
        setAuthError("");
        setLoading(false);
        setCheckingAuth(false);

    }, []);


    // ================= SESSION VERIFICATION =================

    // Verify JWT token when application starts
    const checkSession = useCallback(async () => {

        // Read saved authentication token
        const token = sessionStorage.getItem("token");

        setAuthError("");

        // Stop verification if token is unavailable
        if (!token) {

            setCheckingAuth(false);

            return;
        }

        // Start authentication verification
        setCheckingAuth(true);

        try {

            // Fetch authenticated user profile
            const response = await getProfile();

            // Check whether the same session is still active
            if (sessionStorage.getItem("token") === token) {

                setUser(response.data.user);

            }

        } catch (error) {

            // Logout if the authentication token is invalid
            if (error.response?.status === 401) {

                handleLogout();

            } else {

                // Display connection errors
                setAuthError(getError(error));
            }

        } finally {

            // Stop authentication verification
            setCheckingAuth(false);
        }

    }, [handleLogout]);


    // Verify session when application opens
    useEffect(() => {

        checkSession();

        // Listen for JWT expiration events
        window.addEventListener(
            "sessionExpired",
            handleLogout
        );

        // Remove event listener during cleanup
        return () => {

            window.removeEventListener(
                "sessionExpired",
                handleLogout
            );
        };

    }, [checkSession, handleLogout]);


    // ================= LOGIN =================

    // Handle successful user login
    const handleLogin = (data) => {

        // Store authentication token
        sessionStorage.setItem("token", data.token);

        // Store authenticated user information
        setUser(data.user);

        // Remove previous error messages
        setError("");
        setAuthError("");
    };


    // ================= FETCH FINANCIAL DATA =================

    // Fetch financial information from backend APIs
    const loadData = useCallback(async () => {

        // Get current authentication token
        const token = sessionStorage.getItem("token");

        // Prevent requests without authentication
        if (!token) return;

        // Start loading state
        setLoading(true);

        setError("");

        try {

            // Fetch all financial data simultaneously
            const [
                dashboardResponse,
                transactionResponse,
                subscriptionResponse
            ] = await Promise.all([

                getDashboard(),

                getTransactions(),

                getSubscriptions()
            ]);

            // Ignore responses from expired sessions
            if (sessionStorage.getItem("token") !== token) {
                return;
            }

            // Update dashboard information
            setDashboard(
                dashboardResponse.data.dashboard
            );

            // Update transaction records
            setTransactions(
                transactionResponse.data.transactions
            );

            // Update subscription records
            setSubscriptions(
                subscriptionResponse.data.subscriptions
            );

        } catch (error) {

            // Display API errors for the current session
            if (sessionStorage.getItem("token") === token) {

                setError(getError(error));

            }

        } finally {

            // Stop loading state
            if (sessionStorage.getItem("token") === token) {

                setLoading(false);

            }
        }

    }, []);


    // Fetch financial data after successful authentication
    useEffect(() => {

        if (user) {

            loadData();

        }

    }, [user, loadData]);


    // ================= AUTHENTICATION LOADING =================

    // Display loading screen while checking session
    if (checkingAuth) {

        return (

            <div className="flex min-h-screen items-center
                justify-center bg-slate-100">

                <div className="text-center">

                    {/* Loading indicator */}
                    <div className="mx-auto h-9 w-9 animate-spin
                        rounded-full border-4 border-indigo-200
                        border-t-indigo-600">
                    </div>

                    <p className="mt-4 text-sm text-slate-600">

                        Checking your session...

                    </p>

                </div>

            </div>
        );
    }


    // ================= AUTHENTICATION ERROR =================

    if (authError) {

        return (

            <div className="flex min-h-screen items-center
                justify-center p-5">

                <div className="card w-full max-w-md p-6">

                    <p className="error-message">

                        {authError}

                    </p>

                    <div className="mt-5 flex gap-3">

                        <button
                            onClick={checkSession}
                            className="btn-primary"
                        >
                            Retry
                        </button>

                        <button
                            onClick={handleLogout}
                            className="btn-secondary"
                        >
                            Logout
                        </button>

                    </div>

                </div>

            </div>
        );
    }


    // ================= PUBLIC ROUTES =================

    // Allow logged-out users to access authentication pages
    if (!user) {

        return (

            <Routes>

                {/* Login page */}
                <Route
                    path="/login"
                    element={
                        <Auth onLogin={handleLogin} />
                    }
                />

                {/* Registration page */}
                <Route
                    path="/register"
                    element={
                        <Auth
                            onLogin={handleLogin}
                            isRegister={true}
                        />
                    }
                />

                {/* Redirect unauthenticated users to login */}
                <Route
                    path="*"
                    element={<Navigate to="/login" replace />}
                />

            </Routes>
        );
    }


    // ================= PROTECTED APPLICATION =================

    return (

        <div className="flex min-h-screen flex-col">

            {/* Common navigation bar for all pages */}
            <Navbar
                user={user}
                onLogout={handleLogout}
            />


            {/* Main application content */}
            <main className="mx-auto w-full max-w-7xl
                flex-1 px-4 py-8 sm:px-6">

                {/* Display API error notifications */}
                {error && (

                    <div className="error-message mb-6
                        flex items-center justify-between gap-3">

                        <span>{error}</span>

                        <button
                            onClick={loadData}
                            className="font-semibold underline"
                        >
                            Retry
                        </button>

                    </div>

                )}


                {/* Display loading indicator */}
                {loading && !dashboard && (

                    <div className="flex min-h-72 items-center
                        justify-center">

                        <div className="text-center">

                            <div className="mx-auto h-9 w-9
                                animate-spin rounded-full border-4
                                border-indigo-200 border-t-indigo-600">
                            </div>

                            <p className="mt-4 text-sm text-slate-600">

                                Loading financial data...

                            </p>

                        </div>

                    </div>

                )}


                {/* Display routes after loading financial information */}
                {dashboard && (

                    <Routes>

                        {/* ================= OVERVIEW PAGE ================= */}

                        <Route
                            path="/"
                            element={

                                <Dashboard
                                    data={dashboard}
                                />

                            }
                        />


                        {/* ================= TRANSACTIONS PAGE ================= */}

                        <Route
                            path="/transactions"
                            element={

                                <div className="space-y-6">

                                    <Transactions
                                        records={transactions}
                                        onRefresh={loadData}
                                    />

                                </div>

                            }
                        />


                        {/* ================= SUBSCRIPTIONS PAGE ================= */}

                        <Route
                            path="/subscriptions"
                            element={

                                <div className="space-y-6">

                                    <Subscriptions
                                        records={subscriptions}
                                        onRefresh={loadData}
                                    />

                                </div>

                            }
                        />


                        {/* Redirect unknown URLs to overview */}
                        <Route
                            path="*"
                            element={<Navigate to="/" replace />}
                        />

                    </Routes>

                )}

            </main>


            {/* Common footer for all authenticated pages */}
            <Footer />

        </div>
    );
}


// Export main application component
export default App;