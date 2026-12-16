// Import React Router components for navigation
import { NavLink, Link } from "react-router-dom";

// Receive authenticated user and logout function
function Navbar({ user, onLogout }) {

    // Define navigation menu items
    const navLinks = [

        {
            name: "Overview",
            path: "/"
        },

        {
            name: "Transactions",
            path: "/transactions"
        },

        {
            name: "Subscriptions",
            path: "/subscriptions"
        }
    ];


    return (

        // Keep navbar visible while scrolling
        <header className="sticky top-0 z-40 border-b
            border-slate-200 bg-white shadow-sm">

            <div className="mx-auto flex max-w-7xl flex-wrap
                items-center justify-between gap-4
                px-4 py-4 sm:px-6">

                {/* ================= WEBSITE LOGO ================= */}

                <Link
                    to="/"
                    className="flex items-center gap-3"
                >

                    {/* Website logo */}
                    <div className="flex h-11 w-11 items-center
                        justify-center rounded-xl bg-indigo-600
                        text-2xl font-bold text-white shadow-sm">

                        ₹

                    </div>

                    {/* Website name */}
                    <div>

                        <h1 className="text-base font-bold
                            tracking-tight text-slate-900">

                            Personal Finance

                        </h1>

                        <p className="text-xs font-medium text-slate-500">

                            & Subscription Tracker

                        </p>

                    </div>

                </Link>


                {/* ================= NAVIGATION MENU ================= */}

                <nav className="order-3 flex w-full items-center
                    justify-between gap-1 md:order-2
                    md:w-auto md:gap-2">

                    {/* Generate navigation links dynamically */}
                    {navLinks.map((link) => (

                        <NavLink
                            key={link.path}
                            to={link.path}
                            end
                            className={({ isActive }) =>

                                `rounded-lg px-3 py-2.5 text-sm
                                font-semibold transition-colors
                                sm:px-5 ${
                                    isActive
                                        ? "bg-indigo-100 text-indigo-700"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-indigo-700"
                                }`
                            }
                        >

                            {link.name}

                        </NavLink>

                    ))}

                </nav>


                {/* ================= USER SECTION ================= */}

                <div className="order-2 flex items-center
                    gap-4 md:order-3">

                    {/* User profile information */}
                    <div className="hidden items-center gap-3 sm:flex">

                        {/* Display first character of user name */}
                        <div className="flex h-9 w-9 items-center
                            justify-center rounded-full bg-indigo-100
                            text-sm font-bold text-indigo-700">

                            {user?.name?.charAt(0).toUpperCase()}

                        </div>

                        {/* Display logged-in user name */}
                        <span className="max-w-36 truncate
                            text-sm font-semibold text-slate-700">

                            {user?.name}

                        </span>

                    </div>


                    {/* Logout button */}
                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex items-center gap-2
                            rounded-lg border border-slate-300
                            bg-white px-4 py-2.5 text-sm
                            font-medium text-slate-700
                            transition-colors hover:border-red-200
                            hover:bg-red-50 hover:text-red-600"
                    >

                        {/* Logout SVG icon */}
                        <svg
                            width="17"
                            height="17"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >

                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />

                            <path d="M16 17l5-5-5-5" />

                            <path d="M21 12H9" />

                        </svg>

                        Logout

                    </button>

                </div>

            </div>

        </header>
    );
}

// Export Navbar component
export default Navbar;