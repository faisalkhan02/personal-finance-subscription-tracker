// Load Transaction model to access income and expense records
const Transaction = require("../models/Transaction");

// Load Subscription model to access subscription records
const Subscription = require("../models/Subscription");


// ==================== DASHBOARD CONTROLLER ====================

// Get complete financial dashboard details
const getDashboard = async (req, res) => {

    try {

        // Get the authenticated user's MongoDB ID
        const userId = req.user._id;


        // ==================== DATE CALCULATION ====================

        // Get the current date and time
        const currentDate = new Date();

        // Convert current time into Indian Standard Time
        const indianTime = new Date(
            currentDate.getTime() + 330 * 60 * 1000
        );

        // Get today's calendar date in YYYY-MM-DD format
        const todayString = indianTime.toISOString().slice(0, 10);

        // Create the starting date for renewal filtering
        const today = new Date(todayString);

        // Create a separate date for the renewal deadline
        const nextSevenDays = new Date(today);

        // Include today and the following six calendar days
        nextSevenDays.setUTCDate(
            nextSevenDays.getUTCDate() + 7
        );


        // ==================== TRANSACTION SUMMARY ====================

        // Calculate income, expenses and transaction count
        const transactionSummary = await Transaction.aggregate([

            // Select transactions belonging to the logged-in user
            {
                $match: {
                    user: userId
                }
            },

            // Group all selected transactions together
            {
                $group: {

                    // Combine all records into a single result
                    _id: null,

                    // Calculate total income in paise
                    totalIncome: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "income"] },
                                "$amount",
                                0
                            ]
                        }
                    },

                    // Calculate total expenses in paise
                    totalExpenses: {
                        $sum: {
                            $cond: [
                                { $eq: ["$type", "expense"] },
                                "$amount",
                                0
                            ]
                        }
                    },

                    // Count all transaction records
                    totalTransactions: {
                        $sum: 1
                    }
                }
            }
        ]);


        // Use zero when the user has no transactions
        const summary = transactionSummary[0] || {

            totalIncome: 0,

            totalExpenses: 0,

            totalTransactions: 0
        };


        // Convert total income from paise into rupees
        const totalIncome = summary.totalIncome / 100;

        // Convert total expenses from paise into rupees
        const totalExpenses = summary.totalExpenses / 100;

        // Calculate balance in paise before converting to rupees
        const availableBalance = (
            summary.totalIncome - summary.totalExpenses
        ) / 100;


        // ==================== SUBSCRIPTION SUMMARY ====================

        // Get all active subscriptions of the logged-in user
        const activeSubscriptions = await Subscription.find({

            // Filter subscriptions by user ID
            user: userId,

            // Exclude cancelled subscriptions
            status: "active"

        }).select("amount billingCycle").lean();


        // Store the estimated annual subscription cost in paise
        let annualCostInPaise = 0;

        // Loop through all active subscriptions
        activeSubscriptions.forEach((subscription) => {

            // Convert monthly subscription cost into annual cost
            if (subscription.billingCycle === "monthly") {

                annualCostInPaise += subscription.amount * 12;
            }

            // Add yearly subscription cost directly
            else if (subscription.billingCycle === "yearly") {

                annualCostInPaise += subscription.amount;
            }
        });


        // Calculate average monthly cost and round to nearest paisa
        const monthlySubscriptionCost =
            Math.round(annualCostInPaise / 12) / 100;

        // Convert annual subscription cost into rupees
        const yearlySubscriptionCost = annualCostInPaise / 100;

        // Count active subscriptions
        const activeSubscriptionCount = activeSubscriptions.length;


        // ==================== UPCOMING RENEWALS ====================

        // Find active subscriptions renewing within seven days
        const upcomingRenewals = await Subscription.find({

            // Fetch subscriptions belonging to the logged-in user
            user: userId,

            // Include only active subscriptions
            status: "active",

            // Filter renewal dates within the selected period
            nextRenewalDate: {

                // Include today's date
                $gte: today,

                // Exclude dates after the seven-day window
                $lt: nextSevenDays
            }
        })

        // Display the nearest renewal date first
        .sort({ nextRenewalDate: 1 })

        // Select only the required subscription fields
        .select("name amount category billingCycle nextRenewalDate")

        // Return plain JavaScript objects
        .lean();


        // Convert renewal amounts from paise into rupees
        const formattedRenewals = upcomingRenewals.map(
            (subscription) => ({

                // Copy existing subscription details
                ...subscription,

                // Convert amount into rupees
                amount: subscription.amount / 100
            })
        );


        // ==================== RECENT TRANSACTIONS ====================

        // Get transactions of the authenticated user
        const recentTransactions = await Transaction.find({

            user: userId
        })

        // Sort transactions from newest to oldest
        .sort({ date: -1, createdAt: -1 })

        // Fetch only the latest five transactions
        .limit(5)

        // Select only the required transaction fields
        .select("title amount type category date description")

        // Return plain JavaScript objects
        .lean();


        // Convert recent transaction amounts into rupees
        const formattedTransactions = recentTransactions.map(
            (transaction) => ({

                // Copy existing transaction details
                ...transaction,

                // Convert amount from paise into rupees
                amount: transaction.amount / 100
            })
        );


        // ==================== CATEGORY-WISE EXPENSES ====================

        // Calculate total expenses for each category
        const categoryExpenses = await Transaction.aggregate([

            // Select only expense transactions of the current user
            {
                $match: {

                    user: userId,

                    type: "expense"
                }
            },

            // Group expenses by category
            {
                $group: {

                    // Use category name as the group ID
                    _id: "$category",

                    // Add all expense amounts in the same category
                    totalAmount: {
                        $sum: "$amount"
                    },

                    // Count transactions in each category
                    count: {
                        $sum: 1
                    }
                }
            },

            // Display categories with highest expenses first
            {
                $sort: {
                    totalAmount: -1
                }
            }
        ]);


        // Format category expense data for frontend charts
        const formattedCategoryExpenses = categoryExpenses.map(
            (item) => ({

                // Return category name
                category: item._id,

                // Convert total expense into rupees
                amount: item.totalAmount / 100,

                // Return number of transactions
                count: item.count
            })
        );


        // ==================== FINAL RESPONSE ====================

        // Send complete dashboard information to the frontend
        return res.status(200).json({

            success: true,

            message: "Dashboard data fetched successfully",

            dashboard: {

                // Financial summary cards
                totalIncome: totalIncome,

                totalExpenses: totalExpenses,

                availableBalance: availableBalance,

                // Total transaction count
                totalTransactions: summary.totalTransactions,

                // Subscription summary cards
                monthlySubscriptionCost: monthlySubscriptionCost,

                yearlySubscriptionCost: yearlySubscriptionCost,

                activeSubscriptions: activeSubscriptionCount,

                // Upcoming subscription renewals
                upcomingRenewals: formattedRenewals,

                // Latest five transactions
                recentTransactions: formattedTransactions,

                // Category-wise spending details
                categoryExpenses: formattedCategoryExpenses
            }
        });

    } catch (error) {

        // Display dashboard errors in the backend terminal
        console.error("Dashboard Error:", error.message);

        // Send a generic error response
        return res.status(500).json({

            success: false,

            message: "Internal server error"
        });
    }
};


// Export the dashboard controller for dashboard routes
module.exports = { getDashboard };