// Import Link for navigation between pages
import { Link } from "react-router-dom";

// Import currency and date formatting functions
import {
    formatCurrency,
    formatDate
} from "../services/api";


function Dashboard({ data }) {

    // Define financial summary cards
    const cards = [

        // Income card
        {
            title: "Total Income",
            value: data.totalIncome,
            background: "bg-emerald-50",
            border: "border-emerald-200",
            titleColor: "text-emerald-800",
            valueColor: "text-emerald-900",
            icon: "↗",
            iconStyle: "bg-emerald-200 text-emerald-900"
        },

        // Expense card
        {
            title: "Total Expenses",
            value: data.totalExpenses,
            background: "bg-rose-50",
            border: "border-rose-200",
            titleColor: "text-rose-800",
            valueColor: "text-rose-900",
            icon: "↘",
            iconStyle: "bg-rose-200 text-rose-900"
        },

        // Available balance card
        {
            title: "Available Balance",
            value: data.availableBalance,
            background: "bg-slate-900",
            border: "border-slate-900",
            titleColor: "text-slate-200",
            valueColor: data.availableBalance < 0
                ? "text-rose-300"
                : "text-white",
            icon: "₹",
            iconStyle: "bg-slate-700 text-white"
        },

        // Monthly subscription card
        {
            title: "Monthly Subscriptions",
            value: data.monthlySubscriptionCost,
            background: "bg-indigo-50",
            border: "border-indigo-200",
            titleColor: "text-indigo-800",
            valueColor: "text-indigo-900",
            icon: "↻",
            iconStyle: "bg-indigo-200 text-indigo-900"
        }
    ];


    // Get category-wise expenses from the dashboard API
    const categories = data.categoryExpenses || [];

    // Get upcoming subscription renewals
    const renewals = data.upcomingRenewals || [];


    return (

        <section id="dashboard" className="space-y-6">

            {/* Dashboard heading */}
            <div className="flex flex-wrap items-center
                justify-between gap-3">

                <div>

                    <h1 className="text-2xl font-bold tracking-tight
                        text-slate-900 sm:text-3xl">

                        Financial Overview

                    </h1>

                    <p className="mt-2 text-sm text-slate-600">
                        Track your income, expenses and subscriptions.
                    </p>

                </div>

                {/* Display current date */}
                <div className="rounded-lg border border-slate-300
                    bg-white px-4 py-2.5 text-sm font-medium
                    text-slate-700">

                    {new Date().toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    })}

                </div>

            </div>


            {/* ================= SUMMARY TILES ================= */}

            <div className="grid grid-cols-1 gap-5
                sm:grid-cols-2 lg:grid-cols-4">

                {cards.map((card) => (

                    <div
                        key={card.title}
                        className={`
                            ${card.background}
                            ${card.border}
                            rounded-xl border p-5 shadow-sm
                            transition-shadow hover:shadow-md
                        `}
                    >

                        {/* Card title and icon */}
                        <div className="flex items-center
                            justify-between gap-2">

                            <p className={`
                                ${card.titleColor}
                                text-sm font-semibold
                            `}>

                                {card.title}

                            </p>

                            {/* Simple icon without external library */}
                            <span
                                aria-hidden="true"
                                className={`
                                    ${card.iconStyle}
                                    flex h-9 w-9 shrink-0 items-center
                                    justify-center rounded-lg
                                    text-xl font-semibold
                                `}
                            >

                                {card.icon}

                            </span>

                        </div>

                        {/* Financial amount */}
                        <h2 className={`
                            ${card.valueColor}
                            money mt-4 break-words text-3xl
                            font-bold tracking-tight
                        `}>

                            {formatCurrency(card.value)}

                        </h2>

                    </div>

                ))}

            </div>


            {/* ================= ANALYTICS SECTION ================= */}

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

                {/* Category-wise expense chart */}
                <div className="card p-5 sm:p-6">

                    {/* Chart heading */}
                    <div className="border-b border-slate-200 pb-4">

                        <h2 className="section-title">
                            Spending by Category
                        </h2>

                        <p className="mt-1 text-sm text-slate-600">
                            Distribution of your total expenses
                        </p>

                    </div>

                    <div className="mt-5 space-y-5">

                        {categories.length === 0 ? (

                            // Empty state when no expenses exist
                            <div className="flex min-h-36 flex-col
                                items-center justify-center rounded-lg
                                border border-dashed border-slate-300
                                bg-slate-50 p-5 text-center">

                                <p className="font-semibold text-slate-700">
                                    No expenses yet
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                    Add an expense to see your spending.
                                </p>

                                {/* Navigate to the transactions page */}
                                <Link
                                    to="/transactions"
                                    className="mt-4 text-sm font-semibold
                                        text-indigo-700 hover:underline"
                                >
                                    View transactions →
                                </Link>

                            </div>

                        ) : (

                            categories.map((item) => {

                                // Calculate category expense percentage
                                const percentage = data.totalExpenses > 0
                                    ? (item.amount / data.totalExpenses) * 100
                                    : 0;

                                return (

                                    <div key={item.category}>

                                        {/* Category details */}
                                        <div className="mb-2 flex
                                            items-center justify-between gap-3">

                                            <span className="text-sm
                                                font-medium text-slate-800">

                                                {item.category}

                                            </span>

                                            <div className="flex items-center
                                                gap-3">

                                                <span className="text-xs
                                                    text-slate-500">

                                                    {percentage.toFixed(1)}%

                                                </span>

                                                <span className="money text-sm
                                                    font-semibold text-slate-900">

                                                    {formatCurrency(item.amount)}

                                                </span>

                                            </div>

                                        </div>

                                        {/* Horizontal expense chart */}
                                        <div
                                            role="progressbar"
                                            aria-label={item.category}
                                            aria-valuenow={Math.round(percentage)}
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            className="h-2.5 overflow-hidden
                                                rounded-full bg-slate-200"
                                        >

                                            <div
                                                className="h-full rounded-full
                                                    bg-emerald-700"
                                                style={{
                                                    width: `${percentage}%`
                                                }}
                                            />

                                        </div>

                                    </div>
                                );
                            })
                        )}

                    </div>

                </div>


                {/* ================= UPCOMING RENEWALS ================= */}

                <div className="card p-5 sm:p-6">

                    {/* Renewal section heading */}
                    <div className="flex items-center justify-between
                        border-b border-slate-200 pb-4">

                        <div>

                            <h2 className="section-title">
                                Upcoming Renewals
                            </h2>

                            <p className="mt-1 text-sm text-slate-600">
                                Payments due in the next 7 days
                            </p>

                        </div>

                        {/* Renewal count badge */}
                        <span className="rounded-md bg-indigo-100
                            px-3 py-1 text-sm font-semibold
                            text-indigo-800">

                            {renewals.length}

                        </span>

                    </div>

                    <div className="mt-5">

                        {renewals.length === 0 ? (

                            // Empty state when no subscriptions are due
                            <div className="flex min-h-36 flex-col
                                items-center justify-center rounded-lg
                                border border-dashed border-slate-300
                                bg-slate-50 p-5 text-center">

                                <p className="font-semibold text-slate-700">
                                    No upcoming renewals
                                </p>

                                <p className="mt-1 text-sm text-slate-500">
                                    No payments are due in the next 7 days.
                                </p>

                                {/* Navigate to the subscriptions page */}
                                <Link
                                    to="/subscriptions"
                                    className="mt-4 text-sm font-semibold
                                        text-indigo-700 hover:underline"
                                >
                                    View subscriptions →
                                </Link>

                            </div>

                        ) : (

                            <div className="divide-y divide-slate-200">

                                {renewals.map((item) => (

                                    <div
                                        key={item._id}
                                        className="flex items-center
                                            justify-between gap-4 py-4"
                                    >

                                        <div className="flex items-center gap-3">

                                            {/* Display first letter of service */}
                                            <div className="flex h-10 w-10
                                                shrink-0 items-center justify-center
                                                rounded-lg bg-indigo-100
                                                font-semibold text-indigo-800">

                                                {item.name.charAt(0).toUpperCase()}

                                            </div>

                                            <div>

                                                <p className="font-semibold
                                                    text-slate-800">

                                                    {item.name}

                                                </p>

                                                <p className="mt-1 text-sm
                                                    text-slate-500">

                                                    {formatDate(
                                                        item.nextRenewalDate
                                                    )}

                                                </p>

                                            </div>

                                        </div>

                                        {/* Renewal amount */}
                                        <span className="money font-semibold
                                            text-slate-900">

                                            {formatCurrency(item.amount)}

                                        </span>

                                    </div>

                                ))}

                            </div>
                        )}

                    </div>

                </div>

            </div>


            {/* ================= ADDITIONAL STATISTICS ================= */}

            <div className="card grid grid-cols-1 divide-y
                divide-slate-200 sm:grid-cols-3 sm:divide-x
                sm:divide-y-0">

                {/* Total transaction count */}
                <div className="px-6 py-4">

                    <p className="text-sm font-medium text-slate-600">
                        Total Transactions
                    </p>

                    <p className="mt-1 text-xl font-bold text-slate-900">
                        {data.totalTransactions}
                    </p>

                </div>

                {/* Active subscription count */}
                <div className="px-6 py-4">

                    <p className="text-sm font-medium text-slate-600">
                        Active Subscriptions
                    </p>

                    <p className="mt-1 text-xl font-bold text-emerald-800">
                        {data.activeSubscriptions}
                    </p>

                </div>

                {/* Estimated annual subscription cost */}
                <div className="px-6 py-4">

                    <p className="text-sm font-medium text-slate-600">
                        Estimated Yearly Cost
                    </p>

                    <p className="money mt-1 text-xl font-bold text-indigo-800">

                        {formatCurrency(data.yearlySubscriptionCost)}

                    </p>

                </div>

            </div>

        </section>
    );
}

export default Dashboard;