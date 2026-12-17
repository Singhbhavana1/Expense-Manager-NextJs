
"use client";
import { useEffect } from "react";
import { useState } from "react";
import useSWR from "swr";
import { fetcher } from "@/lib/fetcher";
import { useAuth } from "@/app/contexts/AuthContext";

type Expense = {
  id: number;
  title: string;
  amount: string;
  category: string;
  expense_date: string;
};

type ExpensesResponse = {
  expenses: Expense[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const categories = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Health",
  "Education",
  "Entertainment",
  "Other",
];

const ITEMS_PER_PAGE = 10;

export default function ExpensesPage() {
  // Add / Edit modal
  const [showForm, setShowForm] = useState(false);
  const [editingExpense, setEditingExpense] =
    useState<Expense | null>(null);
const { refreshExpenseSummary } = useAuth();
  // Form fields
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
const [expenseDate, setExpenseDate] = useState("");

  // Delete modal
  const [expenseToDelete, setExpenseToDelete] =
    useState<Expense | null>(null);

  // Feedback and loading states
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Pagination
  const [page, setPage] = useState(1);

  // Fetch expenses
  const { data, error, isLoading, mutate } =
    useSWR<ExpensesResponse>(
      `/api/expenses?search=${encodeURIComponent(
        searchTerm
      )}&category=${encodeURIComponent(
        selectedCategory
      )}&startDate=${startDate}&endDate=${endDate}&page=${page}&limit=${ITEMS_PER_PAGE}`,
      fetcher
    );

  // Reset form
  function resetForm() {
    setTitle("");
    setAmount("");
    setCategory("Food");
    setExpenseDate(new Date().toISOString().split("T")[0]);
    setEditingExpense(null);
    setShowForm(false);
    setFormError("");
  }

  // Open Add modal
  function openAddModal() {
    resetForm();
    setMessage("");
    setShowForm(true);
  }

  // Open Edit modal
  function openEditModal(expense: Expense) {
    setEditingExpense(expense);
    setTitle(expense.title);
    setAmount(expense.amount);
    setCategory(expense.category);
    setExpenseDate(
      typeof expense.expense_date === "string"
        ? expense.expense_date.slice(0, 10)
        : ""
    );
    setFormError("");
    setMessage("");
    setShowForm(true);
  }
useEffect(() => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  setExpenseDate(`${year}-${month}-${day}`);
}, []);
  // Add / Update expense
  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setSubmitting(true);
    setFormError("");
    setMessage("");

    const isEditing = Boolean(editingExpense);

    try {
      const url = isEditing
        ? `/api/expenses/${editingExpense!.id}`
        : "/api/expenses";

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          amount: Number(amount),
          category,
          expense_date: expenseDate,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setFormError(result.message || "Something went wrong");
        return;
      }

      resetForm();

      // New expenses should be visible from the first page
      if (!isEditing) {
        setPage(1);
      }

      setMessage(
        isEditing
          ? "Expense updated successfully!"
          : "Expense added successfully!"
      );

      await mutate();
await refreshExpenseSummary();
    } catch (error) {
      console.error("Expense save error:", error);
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  // Delete expense
  async function handleDelete() {
    if (!expenseToDelete) return;

    const id = expenseToDelete.id;

    setDeletingId(id);
    setMessage("");

    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        setMessage(result.message || "Failed to delete expense");
        return;
      }

      setMessage("Expense deleted successfully!");
      await refreshExpenseSummary();
      setExpenseToDelete(null);

      // If the last item on this page is deleted,
      // go to the previous page.
      if (
        data?.expenses.length === 1 &&
        page > 1
      ) {
        setPage((current) => current - 1);
      } else {
        await mutate();
      }
    } catch (error) {
      console.error("Delete expense error:", error);
      setMessage("Something went wrong while deleting.");
    } finally {
      setDeletingId(null);
    }
  }

  // Clear all filters
  function clearFilters() {
    setSearchTerm("");
    setSelectedCategory("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        Loading expenses...
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-red-400">
        Failed to load expenses.
      </div>
    );
  }

  const totalPages = data?.pagination.totalPages || 0;
  const totalExpenses = data?.pagination.total || 0;

  return (
    <div className="min-h-screen bg-slate-950 p-8 text-white">
     
     

      {/* Feedback */}
      {message && (
        <p className="mt-5 rounded-lg border border-green-500/20 bg-green-500/10 p-3 text-sm text-green-400">
          {message}
        </p>
      )}

      {/* Expenses List */}
      <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        {/* Title */}
        <h2 className="mb-5 text-xl font-semibold">
          All Expenses ({totalExpenses})
        </h2>

        {/* Search and Filters */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <div className="relative">
            <svg
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>

            <input
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 py-3 pl-12 pr-4 text-white placeholder-slate-500 outline-none transition focus:border-violet-500"
            />
          </div>

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-violet-500"
          >
            <option value="">All Categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {/* From Date */}
          <div>
            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-violet-500"
              aria-label="From Date"
            />
          </div>

          {/* To Date */}
          <div>
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-violet-500"
              aria-label="To Date"
            />
          </div>
        </div>

        {/* Clear Filters */}
        <div className="mt-4 flex justify-end">
          <button
            onClick={clearFilters}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            Clear All Filters
          </button>
        </div>

        {/* Expenses */}
        {!data?.expenses || data.expenses.length === 0 ? (
          <p className="mt-6 text-slate-400">
            No expenses found. Try changing your filters.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {data.expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-slate-800 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <h3 className="font-semibold">
                    {expense.title}
                  </h3>

                  <p className="mt-1 text-sm text-slate-400">
                    {expense.category} •{" "}
                    {expense.expense_date.slice(0, 10)}
                  </p>

                  <p className="mt-2 text-lg font-bold text-violet-400">
                    ₹{Number(expense.amount).toFixed(2)}
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => openEditModal(expense)}
                    className="rounded-lg border border-violet-500/40 px-4 py-2 text-sm text-violet-400 hover:bg-violet-500/10"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => setExpenseToDelete(expense)}
                    className="rounded-lg border border-red-500/40 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalExpenses > 0 && totalPages > 1 && (
          <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 sm:flex-row">
            {/* Page information */}
            <p className="text-sm text-slate-400">
              Showing page{" "}
              <span className="font-semibold text-white">
                {page}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-white">
                {totalPages}
              </span>
              {" "}· {totalExpenses} expenses
            </p>

            {/* Pagination buttons */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {/* Previous */}
              <button
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                disabled={page === 1}
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              {/* Page numbers */}
              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              ).map((pageNumber) => (
                <button
                  key={pageNumber}
                  onClick={() => setPage(pageNumber)}
                  aria-current={
                    page === pageNumber ? "page" : undefined
                  }
                  className={`rounded-lg border px-3 py-2 text-sm transition ${
                    page === pageNumber
                      ? "border-violet-500 bg-violet-600 text-white"
                      : "border-slate-700 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {pageNumber}
                </button>
              ))}

              {/* Next */}
              <button
                onClick={() =>
                  setPage((current) =>
                    Math.min(totalPages, current + 1)
                  )
                }
                disabled={page >= totalPages}
                className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={resetForm}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">
                  {editingExpense ? "Edit Expense" : "Add New Expense"}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Enter your expense details below.
                </p>
              </div>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Expense Title */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Expense Title
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Grocery Shopping"
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-violet-500"
                />
              </div>

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Amount (₹)
                </label>

                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  min="0.01"
                  step="0.01"
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-violet-500"
                />
              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Category
                </label>

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-violet-500"
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {/* Expense Date */}
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Expense Date
                </label>

                <input
                  type="date"
                  value={expenseDate}
                  onChange={(e) => setExpenseDate(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white outline-none focus:border-violet-500"
                />
              </div>

              {/* Form Error */}
              {formError && (
                <p className="text-sm text-red-400">
                  {formError}
                </p>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={submitting}
                  className="rounded-lg border border-slate-700 px-5 py-3 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-violet-600 px-5 py-3 font-semibold hover:bg-violet-700 disabled:opacity-50"
                >
                  {submitting
                    ? "Saving..."
                    : editingExpense
                      ? "Update Expense"
                      : "Save Expense"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {expenseToDelete && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setExpenseToDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4h8v2" />
                  <path d="M19 6l-1 14H6L5 6" />
                  <path d="M10 11v5" />
                  <path d="M14 11v5" />
                </svg>
              </div>

              <div>
                <h2 className="text-xl font-bold text-white">
                  Delete Expense?
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-400">
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-white">
                    {expenseToDelete.title}
                  </span>
                  ? This action cannot be undone.
                </p>

                <p className="mt-2 text-lg font-bold text-violet-400">
                  ₹{Number(expenseToDelete.amount).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button
                onClick={() => setExpenseToDelete(null)}
                disabled={deletingId !== null}
                className="rounded-lg border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                disabled={deletingId !== null}
                className="rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {deletingId !== null ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
