// Import React hooks for state and dialog management
import { useRef, useState } from "react";

// Import common API error handling function
import { getError } from "../services/api";


// Reusable component for transactions and subscriptions
function RecordSection({

    id,
    title,
    singular,
    records = [],
    fields,
    columns,
    initialValues,
    searchKey,
    filterKey,
    filterOptions,
    createRecord,
    updateRecord,
    deleteRecord,
    onRefresh

}) {

    // ==================== STATE MANAGEMENT ====================

    // Store search input value
    const [search, setSearch] = useState("");

    // Store selected filter value
    const [filter, setFilter] = useState("");

    // Store form input values
    const [form, setForm] = useState(initialValues);

    // Store the ID of the record being edited
    const [editingId, setEditingId] = useState(null);

    // Track API request loading state
    const [saving, setSaving] = useState(false);

    // Store error messages
    const [error, setError] = useState("");

    // Store success messages
    const [message, setMessage] = useState("");

    // Track whether the popup form is open
    const [isFormOpen, setIsFormOpen] = useState(false);

    // Store the record selected for deletion
    const [deleteTarget, setDeleteTarget] = useState(null);

    // Reference the add and edit popup
    const dialogRef = useRef(null);

    // Reference the delete confirmation popup
    const deleteDialogRef = useRef(null);

    // Identify the current section
    const isTransaction = id === "transactions";


    // ==================== SEARCH AND FILTER ====================

    // Filter records based on search input and selected filter
    const filteredRecords = records.filter((record) => {

        // Combine record name, category and description
        const text = `
            ${record[searchKey] || ""}
            ${record.category || ""}
            ${record.description || ""}
        `.toLowerCase();

        // Check whether record matches search text
        const matchesSearch = text.includes(
            search.trim().toLowerCase()
        );

        // Check whether record matches selected filter
        const matchesFilter =
            !filter || record[filterKey] === filter;

        // Return records matching both conditions
        return matchesSearch && matchesFilter;
    });


    // Reset search and filter values
    const clearFilters = () => {

        setSearch("");
        setFilter("");
    };


    // ==================== OPEN FORM ====================

    // Open popup for adding or editing a record
    const openForm = (record = null) => {

        // Remove previous notifications
        setError("");
        setMessage("");

        // Check whether a record is being edited
        if (record) {

            // Store the selected record ID
            setEditingId(record._id);

            // Create an object for editable form values
            const values = {};

            // Loop through all form fields
            fields.forEach((field) => {

                // Read existing field value
                const value = record[field.name];

                // Convert database date into HTML date input format
                if (field.type === "date") {

                    values[field.name] =
                        value?.slice(0, 10) || "";

                } else {

                    // Use existing value or empty string
                    values[field.name] = value ?? "";
                }
            });

            // Fill the form with existing record details
            setForm(values);

        } else {

            // Clear editing ID for a new record
            setEditingId(null);

            // Reset form to its default values
            setForm({ ...initialValues });
        }

        // Update popup visibility state
        setIsFormOpen(true);

        // Display the popup
        dialogRef.current.showModal();
    };


    // ==================== CLOSE FORM ====================

    // Close add or edit popup
    const closeForm = () => {

        // Close native HTML dialog
        dialogRef.current.close();

        // Reset form visibility state
        setIsFormOpen(false);

        // Clear previous errors
        setError("");

        // Clear editing ID
        setEditingId(null);
    };


    // ==================== HANDLE INPUT ====================

    // Update form fields dynamically
    const handleChange = (e) => {

        // Extract input name and value
        const { name, value } = e.target;

        // Update the selected field
        setForm((previousForm) => ({
            ...previousForm,
            [name]: value
        }));
    };


    // ==================== CREATE AND UPDATE ====================

    // Handle form submission
    const handleSubmit = async (e) => {

        // Prevent browser page refresh
        e.preventDefault();

        // Prevent duplicate requests
        if (saving) return;

        // Clear previous messages
        setError("");
        setMessage("");

        // Validate transaction or subscription amount
        if (
            !Number.isFinite(Number(form.amount)) ||
            Number(form.amount) <= 0
        ) {

            setError("Please enter a valid amount.");

            return;
        }

        // Validate subscription renewal date
        if (
            !isTransaction &&
            form.nextRenewalDate <= form.startDate
        ) {

            setError("Renewal date must be after the start date.");

            return;
        }

        // Start loading state
        setSaving(true);

        try {

            // Call update API when editing an existing record
            // Otherwise call the create API
            const response = editingId
                ? await updateRecord(editingId, form)
                : await createRecord(form);

            // Close popup after successful operation
            closeForm();

            // Display backend success message
            setMessage(response.data.message);

            // Reset filters so the latest records are visible
            clearFilters();

            // Refresh dashboard and tables
            await onRefresh();

        } catch (error) {

            // Display validation or API errors
            setError(getError(error));

        } finally {

            // Stop loading state
            setSaving(false);
        }
    };


    // ==================== DELETE CONFIRMATION ====================

    // Open delete confirmation popup
    const openDeleteDialog = (record) => {

        // Remove previous messages
        setError("");
        setMessage("");

        // Store the selected record
        setDeleteTarget(record);

        // Display delete confirmation dialog
        deleteDialogRef.current.showModal();
    };


    // Close delete confirmation popup
    const closeDeleteDialog = () => {

        // Close the dialog
        deleteDialogRef.current.close();

        // Clear selected record
        setDeleteTarget(null);

        // Clear previous errors
        setError("");
    };


    // ==================== DELETE RECORD ====================

    // Delete the selected transaction or subscription
    const handleDelete = async () => {

        // Stop execution if no record is selected
        if (!deleteTarget || saving) return;

        // Start loading state
        setSaving(true);

        // Clear previous notifications
        setError("");
        setMessage("");

        try {

            // Send delete request to the backend
            const response = await deleteRecord(
                deleteTarget._id
            );

            // Close delete confirmation dialog
            closeDeleteDialog();

            // Display successful deletion message
            setMessage(response.data.message);

            // Refresh dashboard and table data
            await onRefresh();

        } catch (error) {

            // Display deletion error
            setError(getError(error));

        } finally {

            // Stop loading state
            setSaving(false);
        }
    };


    // ==================== USER INTERFACE ====================

    return (

        <section
            id={id}
            className="overflow-hidden rounded-xl border
                border-slate-300 bg-white shadow-sm"
        >

            {/* ================= SECTION HEADER ================= */}

            <div className="flex flex-wrap items-center justify-between
                gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">

                <div>

                    {/* Section title and record count */}
                    <div className="flex items-center gap-3">

                        <h2 className="text-xl font-semibold
                            tracking-tight text-slate-900">

                            {title}

                        </h2>

                        {/* Total record count badge */}
                        <span className="flex min-w-7 items-center
                            justify-center rounded-md bg-slate-100
                            px-2 py-1 text-xs font-semibold
                            text-slate-700">

                            {records.length}

                        </span>

                    </div>

                    {/* Section description */}
                    <p className="mt-1.5 text-sm text-slate-600">

                        {isTransaction
                            ? "Manage your income and expenses."
                            : "Manage your recurring payments and renewals."}

                    </p>

                </div>


                {/* Add new record button */}
                <button
                    type="button"
                    onClick={() => openForm()}
                    disabled={saving}
                    className="flex items-center justify-center
                        gap-2 rounded-lg bg-indigo-700 px-5 py-3
                        text-sm font-semibold text-white shadow-sm
                        transition-colors hover:bg-indigo-800
                        active:bg-indigo-900"
                >

                    {/* Plus icon without external library */}
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                    >
                        <path d="M12 5v14M5 12h14" />
                    </svg>

                    <span>
                        Add {singular}
                    </span>

                </button>

            </div>


            {/* ================= SEARCH AND FILTER ================= */}

            <div className="flex flex-col gap-4 border-b
                border-slate-200 bg-slate-50 px-5 py-5
                sm:flex-row sm:items-end sm:px-6">

                {/* Search input container */}
                <div className="w-full sm:max-w-sm">

                    <label
                        htmlFor={`${id}-search`}
                        className="mb-2 block text-sm font-semibold
                            text-slate-700"
                    >
                        Search
                    </label>

                    <div className="relative">

                        {/* Search icon */}
                        <svg
                            className="pointer-events-none absolute
                                left-3 top-1/2 -translate-y-1/2
                                text-slate-500"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            aria-hidden="true"
                        >

                            <circle cx="11" cy="11" r="7" />

                            <path d="m20 20-4-4" />

                        </svg>

                        {/* Search field */}
                        <input
                            id={`${id}-search`}
                            type="search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={`Search ${title.toLowerCase()}...`}
                            className="h-11 w-full rounded-lg border
                                border-slate-400 bg-white py-2.5
                                pl-10 pr-4 text-sm text-slate-900
                                shadow-sm outline-none transition
                                placeholder:text-slate-500
                                hover:border-slate-500
                                focus:border-indigo-700
                                focus:ring-2 focus:ring-indigo-100"
                        />

                    </div>

                </div>


                {/* Filter dropdown */}
                <div className="w-full sm:max-w-48">

                    <label
                        htmlFor={`${id}-filter`}
                        className="mb-2 block text-sm font-semibold
                            text-slate-700"
                    >

                        {isTransaction
                            ? "Transaction type"
                            : "Subscription status"}

                    </label>

                    <select
                        id={`${id}-filter`}
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="h-11 w-full cursor-pointer rounded-lg
                            border border-slate-400 bg-white px-3
                            text-sm font-medium text-slate-800
                            shadow-sm outline-none transition
                            hover:border-slate-500
                            focus:border-indigo-700
                            focus:ring-2 focus:ring-indigo-100"
                    >

                        {/* Default filter option */}
                        <option value="">

                            {isTransaction
                                ? "All transactions"
                                : "All subscriptions"}

                        </option>

                        {/* Generate available filter options */}
                        {filterOptions.map((option) => (

                            <option
                                key={option.value}
                                value={option.value}
                            >

                                {option.label}

                            </option>

                        ))}

                    </select>

                </div>


                {/* Show clear button when filters are applied */}
                {(search || filter) && (

                    <button
                        type="button"
                        onClick={clearFilters}
                        className="h-11 rounded-lg border
                            border-slate-300 bg-white px-4
                            text-sm font-medium text-slate-700
                            hover:bg-slate-100"
                    >

                        Clear filters

                    </button>

                )}

            </div>


            {/* ================= SUCCESS MESSAGE ================= */}

            {message && (

                <div
                    role="status"
                    className="mx-5 mt-4 flex items-center
                        justify-between gap-3 rounded-lg border
                        border-indigo-200 bg-indigo-50
                        px-4 py-3 text-sm font-medium
                        text-indigo-800 sm:mx-6"
                >

                    <span>{message}</span>

                    {/* Close notification */}
                    <button
                        type="button"
                        onClick={() => setMessage("")}
                        aria-label="Dismiss notification"
                        className="text-xl leading-none"
                    >
                        ×
                    </button>

                </div>

            )}


            {/* ================= ERROR MESSAGE ================= */}

            {error && !isFormOpen && !deleteTarget && (

                <div
                    role="alert"
                    className="mx-5 mt-4 rounded-lg border
                        border-red-200 bg-red-50 px-4 py-3
                        text-sm text-red-700 sm:mx-6"
                >

                    {error}

                </div>

            )}


            {/* ================= RESPONSIVE TABLE ================= */}

            <div className="overflow-x-auto">

                <table className="w-full min-w-[750px]
                    border-collapse text-left">

                    {/* Table headings */}
                    <thead className="bg-slate-100">

                        <tr>

                            {columns.map((column) => (

                                <th
                                    key={column.key}
                                    scope="col"
                                    className="whitespace-nowrap
                                        px-6 py-4 text-xs
                                        font-bold uppercase
                                        tracking-wider text-slate-700"
                                >

                                    {column.label}

                                </th>

                            ))}

                            {/* Action column */}
                            <th
                                scope="col"
                                className="whitespace-nowrap
                                    px-6 py-4 text-right text-xs
                                    font-bold uppercase tracking-wider
                                    text-slate-700"
                            >

                                Actions

                            </th>

                        </tr>

                    </thead>


                    {/* Table records */}
                    <tbody className="divide-y divide-slate-200">

                        {filteredRecords.map((record) => (

                            <tr
                                key={record._id}
                                className="transition-colors
                                    hover:bg-slate-50"
                            >

                                {/* Generate table cells dynamically */}
                                {columns.map((column) => (

                                    <td
                                        key={column.key}
                                        className="whitespace-nowrap
                                            px-6 py-5 text-sm
                                            text-slate-700"
                                    >

                                        {/* Use custom display format if available */}
                                        {column.render
                                            ? column.render(record)
                                            : record[column.key]}

                                    </td>

                                ))}


                                {/* Edit and delete action buttons */}
                                <td className="whitespace-nowrap
                                    px-6 py-5">

                                    <div className="flex items-center
                                        justify-end gap-2">

                                        {/* Edit button */}
                                        <button
                                            type="button"
                                            onClick={() => openForm(record)}
                                            disabled={saving}
                                            className="inline-flex items-center
                                                gap-1.5 rounded-md border
                                                border-indigo-300
                                                bg-indigo-50 px-3 py-2
                                                text-xs font-semibold
                                                text-indigo-800
                                                transition-colors
                                                hover:bg-indigo-100"
                                        >

                                            {/* Edit icon */}
                                            <svg
                                                width="15"
                                                height="15"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >

                                                <path d="M12 20h9" />

                                                <path
                                                    d="M16.5 3.5a2.12 2.12
                                                    0 0 1 3 3L7 19l-4
                                                    1 1-4Z"
                                                />

                                            </svg>

                                            Edit

                                        </button>


                                        {/* Delete button */}
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openDeleteDialog(record)
                                            }
                                            disabled={saving}
                                            className="inline-flex items-center
                                                gap-1.5 rounded-md border
                                                border-red-200 bg-red-50
                                                px-3 py-2 text-xs
                                                font-semibold text-red-700
                                                transition-colors
                                                hover:bg-red-100"
                                        >

                                            {/* Delete icon */}
                                            <svg
                                                width="15"
                                                height="15"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >

                                                <path d="M3 6h18" />

                                                <path
                                                    d="M19 6l-1 14a2 2
                                                    0 0 1-2 2H8a2 2
                                                    0 0 1-2-2L5 6"
                                                />

                                                <path d="M9 6V3h6v3" />

                                                <path d="M10 10v8M14 10v8" />

                                            </svg>

                                            Delete

                                        </button>

                                    </div>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>


            {/* ================= EMPTY STATE ================= */}

            {filteredRecords.length === 0 && (

                <div className="flex flex-col items-center
                    justify-center px-5 py-12 text-center">

                    {/* Empty record icon */}
                    <div className="mb-4 flex h-14 w-14
                        items-center justify-center rounded-full
                        bg-slate-100 text-slate-600">

                        <svg
                            width="27"
                            height="27"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >

                            <rect
                                x="4"
                                y="3"
                                width="16"
                                height="18"
                                rx="2"
                            />

                            <path d="M8 8h8M8 12h8M8 16h5" />

                        </svg>

                    </div>

                    {/* Empty state heading */}
                    <h3 className="text-base font-semibold
                        text-slate-800">

                        {records.length === 0
                            ? `No ${title.toLowerCase()} yet`
                            : "No matching records found"}

                    </h3>

                    {/* Empty state description */}
                    <p className="mt-2 max-w-sm text-sm
                        leading-6 text-slate-600">

                        {records.length === 0
                            ? isTransaction
                                ? "Add your first income or expense to start tracking your finances."
                                : "Add a subscription to track recurring payments and renewal dates."
                            : "Try a different search term or clear your filters."}

                    </p>

                    {/* Empty state action */}
                    {records.length === 0 ? (

                        <button
                            type="button"
                            onClick={() => openForm()}
                            disabled={saving}
                            className="mt-4 text-sm font-semibold
                                text-indigo-800 hover:underline"
                        >

                            + Add your first {singular}

                        </button>

                    ) : (

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-4 text-sm font-semibold
                                text-indigo-800 hover:underline"
                        >

                            Clear filters

                        </button>

                    )}

                </div>

            )}


            {/* ================= TABLE FOOTER ================= */}

            {filteredRecords.length > 0 && (

                <div className="flex items-center justify-between
                    border-t border-slate-200 bg-slate-50
                    px-6 py-4">

                    {/* Display visible record count */}
                    <p className="text-sm text-slate-600">

                        Showing{" "}

                        <span className="font-semibold text-slate-800">
                            {filteredRecords.length}
                        </span>

                        {" "}of{" "}

                        <span className="font-semibold text-slate-800">
                            {records.length}
                        </span>

                        {" "}records

                    </p>

                </div>

            )}


            {/* ================= ADD AND EDIT POPUP ================= */}

            <dialog
                ref={dialogRef}
                aria-labelledby={`${id}-form-title`}
                className="m-auto max-h-[92vh] w-[94%]
                    max-w-xl overflow-y-auto rounded-2xl
                    border border-slate-200 bg-white
                    p-0 shadow-2xl"
                onCancel={(e) => {

                    // Prevent closing while saving
                    if (saving) {

                        e.preventDefault();

                    } else {

                        setIsFormOpen(false);
                        setError("");
                        setEditingId(null);
                    }
                }}
            >

                {/* Popup header */}
                <div className="flex items-center justify-between
                    border-b border-slate-200 bg-slate-50
                    px-6 py-5">

                    <div>

                        <h2
                            id={`${id}-form-title`}
                            className="text-xl font-semibold
                                capitalize text-slate-900"
                        >

                            {editingId ? "Edit" : "Add"} {singular}

                        </h2>

                        <p className="mt-1 text-sm text-slate-600">

                            {editingId
                                ? "Update the details below."
                                : `Enter your ${singular} details below.`}

                        </p>

                    </div>

                    {/* Popup close button */}
                    <button
                        type="button"
                        onClick={closeForm}
                        disabled={saving}
                        aria-label="Close form"
                        className="flex h-9 w-9 items-center
                            justify-center rounded-lg border
                            border-slate-300 bg-white text-xl
                            text-slate-600 hover:bg-slate-100"
                    >

                        ×

                    </button>

                </div>


                {/* Add and edit form */}
                <form onSubmit={handleSubmit}>

                    <div className="p-6">

                        {/* Form validation error */}
                        {error && (

                            <div
                                role="alert"
                                className="mb-5 rounded-lg border
                                    border-red-200 bg-red-50
                                    px-4 py-3 text-sm text-red-700"
                            >

                                {error}

                            </div>

                        )}


                        {/* Dynamic form fields */}
                        <div className="grid grid-cols-1
                            gap-5 sm:grid-cols-2">

                            {fields.map((field) => (

                                <div
                                    key={field.name}
                                    className={
                                        field.full
                                            ? "sm:col-span-2"
                                            : ""
                                    }
                                >

                                    {/* Input field label */}
                                    <label
                                        htmlFor={`${id}-${field.name}`}
                                        className="mb-2 block text-sm
                                            font-semibold text-slate-800"
                                    >

                                        {field.label}

                                        {/* Required field indicator */}
                                        {field.type !== "textarea" && (

                                            <span className="ml-1 text-red-600">
                                                *
                                            </span>

                                        )}

                                    </label>


                                    {/* Dropdown input */}
                                    {field.type === "select" ? (

                                        <select
                                            id={`${id}-${field.name}`}
                                            name={field.name}
                                            value={form[field.name] ?? ""}
                                            onChange={handleChange}
                                            required
                                            className="h-12 w-full
                                                cursor-pointer rounded-lg
                                                border border-slate-400
                                                bg-white px-3 text-sm
                                                text-slate-900 shadow-sm
                                                outline-none transition
                                                hover:border-slate-500
                                                focus:border-indigo-700
                                                focus:ring-2
                                                focus:ring-indigo-100"
                                        >

                                            {/* Generate dropdown options */}
                                            {field.options.map((option) => (

                                                <option
                                                    key={option.value}
                                                    value={option.value}
                                                >

                                                    {option.label}

                                                </option>

                                            ))}

                                        </select>

                                    ) : field.type === "textarea" ? (

                                        /* Description field */
                                        <textarea
                                            id={`${id}-${field.name}`}
                                            name={field.name}
                                            rows={3}
                                            value={form[field.name] ?? ""}
                                            onChange={handleChange}
                                            maxLength={500}
                                            placeholder="Add a note (optional)"
                                            className="w-full resize-y
                                                rounded-lg border
                                                border-slate-400
                                                bg-white px-4 py-3
                                                text-sm text-slate-900
                                                shadow-sm outline-none
                                                transition
                                                placeholder:text-slate-500
                                                hover:border-slate-500
                                                focus:border-indigo-700
                                                focus:ring-2
                                                focus:ring-indigo-100"
                                        />

                                    ) : (

                                        /* Text, amount and date fields */
                                        <input
                                            id={`${id}-${field.name}`}
                                            type={field.type}
                                            name={field.name}
                                            value={form[field.name] ?? ""}
                                            onChange={handleChange}
                                            placeholder={field.placeholder}
                                            min={
                                                field.type === "number"
                                                    ? "0.01"
                                                    : undefined
                                            }
                                            step={
                                                field.type === "number"
                                                    ? "0.01"
                                                    : undefined
                                            }
                                            maxLength={field.maxLength}
                                            required
                                            className="h-12 w-full
                                                rounded-lg border
                                                border-slate-400
                                                bg-white px-4
                                                text-sm text-slate-900
                                                shadow-sm outline-none
                                                transition
                                                placeholder:text-slate-500
                                                hover:border-slate-500
                                                focus:border-indigo-700
                                                focus:ring-2
                                                focus:ring-indigo-100"
                                        />

                                    )}

                                </div>

                            ))}

                        </div>

                    </div>


                    {/* Form footer buttons */}
                    <div className="flex flex-wrap justify-end
                        gap-3 border-t border-slate-200
                        bg-slate-50 px-6 py-5">

                        {/* Cancel button */}
                        <button
                            type="button"
                            onClick={closeForm}
                            disabled={saving}
                            className="rounded-lg border
                                border-slate-300 bg-white
                                px-5 py-2.5 text-sm
                                font-semibold text-slate-700
                                hover:bg-slate-100"
                        >

                            Cancel

                        </button>

                        {/* Save button */}
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-indigo-700
                                px-5 py-2.5 text-sm font-semibold
                                text-white shadow-sm
                                hover:bg-indigo-800"
                        >

                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Save changes"
                                    : `Add ${singular}`}

                        </button>

                    </div>

                </form>

            </dialog>


            {/* ================= DELETE CONFIRMATION POPUP ================= */}

            <dialog
                ref={deleteDialogRef}
                aria-labelledby={`${id}-delete-title`}
                className="m-auto w-[92%] max-w-md
                    rounded-2xl border border-slate-200
                    bg-white p-0 shadow-2xl"
                onCancel={(e) => {

                    // Prevent popup closing during deletion
                    if (saving) {

                        e.preventDefault();

                    } else {

                        setDeleteTarget(null);
                        setError("");
                    }
                }}
            >

                <div className="p-6">

                    {/* Delete warning icon */}
                    <div className="mb-5 flex h-12 w-12
                        items-center justify-center
                        rounded-full bg-red-100 text-red-600">

                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >

                            <path d="M3 6h18" />

                            <path
                                d="M19 6l-1 14a2 2
                                0 0 1-2 2H8a2 2
                                0 0 1-2-2L5 6"
                            />

                            <path d="M9 6V3h6v3" />

                            <path d="M10 10v8M14 10v8" />

                        </svg>

                    </div>

                    {/* Delete confirmation heading */}
                    <h2
                        id={`${id}-delete-title`}
                        className="text-xl font-semibold text-slate-900"
                    >

                        Delete {singular}?

                    </h2>

                    {/* Display selected record name */}
                    <p className="mt-3 text-sm leading-6 text-slate-600">

                        Are you sure you want to delete{" "}

                        <strong className="break-words text-slate-900">

                            {deleteTarget?.[searchKey]}

                        </strong>

                        ? This action cannot be undone.

                    </p>

                    {/* Display delete error */}
                    {error && (

                        <p
                            role="alert"
                            className="mt-4 rounded-lg bg-red-50
                                p-3 text-sm text-red-700"
                        >

                            {error}

                        </p>

                    )}

                </div>


                {/* Delete popup buttons */}
                <div className="flex justify-end gap-3
                    border-t border-slate-200 bg-slate-50
                    px-6 py-4">

                    {/* Cancel deletion */}
                    <button
                        type="button"
                        onClick={closeDeleteDialog}
                        disabled={saving}
                        className="rounded-lg border
                            border-slate-300 bg-white
                            px-5 py-2.5 text-sm font-semibold
                            text-slate-700 hover:bg-slate-100"
                    >

                        Cancel

                    </button>

                    {/* Confirm deletion */}
                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={saving}
                        className="rounded-lg bg-red-600
                            px-5 py-2.5 text-sm font-semibold
                            text-white hover:bg-red-700"
                    >

                        {saving ? "Deleting..." : "Delete"}

                    </button>

                </div>

            </dialog>

        </section>
    );
}


// Export reusable component
export default RecordSection;