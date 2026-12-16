// Import reusable table and form component
import RecordSection from "./RecordSection";

// Import transaction APIs and helper functions
import {
    addTransaction,
    updateTransaction,
    deleteTransaction,
    formatCurrency,
    formatDate,
    getToday
} from "../services/api";

function Transactions({ records, onRefresh }) {

    // Define available transaction types
    const types = [
        { value: "income", label: "Income" },
        { value: "expense", label: "Expense" }
    ];

    // Define default values for new transactions
    const initialValues = {
        title: "",
        amount: "",
        type: "expense",
        category: "",
        date: getToday(),
        description: ""
    };


    // Define transaction form fields
    const fields = [

        {
            name: "title",
            label: "Transaction title",
            type: "text",
            placeholder: "Salary, rent, shopping...",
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
            name: "type",
            label: "Transaction type",
            type: "select",
            options: types
        },

        {
            name: "category",
            label: "Category",
            type: "text",
            placeholder: "Food, travel, salary...",
            maxLength: 50
        },

        {
            name: "date",
            label: "Date",
            type: "date"
        },

        {
            name: "description",
            label: "Description",
            type: "textarea",
            full: true
        }
    ];


    // Define transaction table columns
    const columns = [

        {
            key: "title",
            label: "Title",

            // Display transaction title and description
            render: (record) => (

                <div className="max-w-56">

                    <p className="truncate font-medium text-gray-900">
                        {record.title}
                    </p>

                    {record.description && (

                        <p
                            title={record.description}
                            className="mt-1 truncate text-xs text-gray-400"
                        >
                            {record.description}
                        </p>

                    )}

                </div>
            )
        },

        {
            key: "category",
            label: "Category"
        },

        {
            key: "type",
            label: "Type",

            // Display income and expense badges
            render: (record) => (

                <span className={`rounded px-2.5 py-1 text-xs font-medium
                    capitalize ${
                        record.type === "income"
                            ? "bg-green-50 text-green-800"
                            : "bg-red-50 text-red-700"
                    }`}>

                    {record.type}

                </span>
            )
        },

        {
            key: "date",
            label: "Date",
            render: (record) => formatDate(record.date)
        },

        {
            key: "amount",
            label: "Amount",

            // Show positive and negative amounts
            render: (record) => (

                <span className={`money font-semibold ${
                    record.type === "income"
                        ? "text-green-800"
                        : "text-red-600"
                }`}>

                    {record.type === "income" ? "+" : "−"}

                    {formatCurrency(record.amount)}

                </span>
            )
        }
    ];


    return (

        // Pass transaction configuration to reusable component
        <RecordSection
            id="transactions"
            title="Transactions"
            singular="transaction"
            records={records}
            fields={fields}
            columns={columns}
            initialValues={initialValues}
            searchKey="title"
            filterKey="type"
            filterOptions={types}
            createRecord={addTransaction}
            updateRecord={updateTransaction}
            deleteRecord={deleteTransaction}
            onRefresh={onRefresh}
        />
    );
}

export default Transactions;