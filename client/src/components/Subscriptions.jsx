// Import reusable table and form component
import RecordSection from "./RecordSection";

// Import subscription APIs and helper functions
import {
    addSubscription,
    updateSubscription,
    deleteSubscription,
    formatCurrency,
    formatDate,
    getToday
} from "../services/api";

function Subscriptions({ records, onRefresh }) {

    // Define subscription billing options
    const billingCycles = [
        { value: "monthly", label: "Monthly" },
        { value: "yearly", label: "Yearly" }
    ];

    // Define subscription status options
    const statuses = [
        { value: "active", label: "Active" },
        { value: "cancelled", label: "Cancelled" }
    ];


    // Set default values for new subscriptions
    const initialValues = {
        name: "",
        amount: "",
        category: "",
        billingCycle: "monthly",
        startDate: getToday(),
        nextRenewalDate: "",
        status: "active",
        description: ""
    };


    // Define subscription form fields
    const fields = [

        {
            name: "name",
            label: "Subscription name",
            type: "text",
            placeholder: "Netflix, Spotify...",
            maxLength: 100,
            full: true
        },

        {
            name: "amount",
            label: "Amount (₹)",
            type: "number",
            placeholder: "0.00"
        },

        {
            name: "category",
            label: "Category",
            type: "text",
            placeholder: "Entertainment, music...",
            maxLength: 50
        },

        {
            name: "billingCycle",
            label: "Billing cycle",
            type: "select",
            options: billingCycles
        },

        {
            name: "status",
            label: "Status",
            type: "select",
            options: statuses
        },

        {
            name: "startDate",
            label: "Start date",
            type: "date"
        },

        {
            name: "nextRenewalDate",
            label: "Next renewal date",
            type: "date"
        },

        {
            name: "description",
            label: "Description",
            type: "textarea",
            full: true
        }
    ];


    // Define subscription table columns
    const columns = [

        {
            key: "name",
            label: "Service",

            // Display subscription service name
            render: (record) => (

                <span className="font-medium text-gray-900">
                    {record.name}
                </span>
            )
        },

        {
            key: "category",
            label: "Category"
        },

        {
            key: "amount",
            label: "Amount",

            // Format subscription cost
            render: (record) => (

                <span className="money font-semibold">
                    {formatCurrency(record.amount)}
                </span>
            )
        },

        {
            key: "billingCycle",
            label: "Billing cycle",

            render: (record) => (

                <span className="capitalize">
                    {record.billingCycle}
                </span>
            )
        },

        {
            key: "nextRenewalDate",
            label: "Next renewal",

            // Hide renewal date for cancelled subscriptions
            render: (record) => record.status === "active"
                ? formatDate(record.nextRenewalDate)
                : "—"
        },

        {
            key: "status",
            label: "Status",

            // Display subscription status badge
            render: (record) => (

                <span className={`rounded px-2.5 py-1 text-xs font-medium
                    capitalize ${
                        record.status === "active"
                            ? "bg-green-50 text-green-800"
                            : "bg-gray-100 text-gray-500"
                    }`}>

                    {record.status}

                </span>
            )
        }
    ];


    return (

        // Pass subscription configuration to reusable component
        <RecordSection
            id="subscriptions"
            title="Subscriptions"
            singular="subscription"
            records={records}
            fields={fields}
            columns={columns}
            initialValues={initialValues}
            searchKey="name"
            filterKey="status"
            filterOptions={statuses}
            createRecord={addSubscription}
            updateRecord={updateSubscription}
            deleteRecord={deleteSubscription}
            onRefresh={onRefresh}
        />
    );
}

export default Subscriptions;