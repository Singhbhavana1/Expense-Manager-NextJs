
"use client";

import { useState } from "react";
import useSWR from "swr";

type BudgetData = {
  budget: {
    amount: number;
    month: string;
  } | null;
};

const fetcher = async (url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to fetch budget");
  }

  return response.json();
};

function currency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function BudgetCard() {
  const { data, error, isLoading, mutate } =
    useSWR<BudgetData>("/api/budget", fetcher);

  const [isEditing, setIsEditing] = useState(false);
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const budget = Number(data?.budget?.amount ?? 0);

  const spentResponse = useSWR<{ summary: { monthlyExpenses: number } }>(
    "/api/dashboard/summary",
    fetcher
  );

  const spent = Number(
    spentResponse.data?.summary?.monthlyExpenses ?? 0
  );

  const remaining = Math.max(budget - spent, 0);
  const percentage = budget > 0 ? (spent / budget) * 100 : 0;
  const exceeded = budget > 0 && spent > budget;

  function openEditor() {
    setAmount(budget > 0 ? String(budget) : "");
    setMessage("");
    setIsEditing(true);
  }

  async function handleSave() {
    const value = Number(amount);

    if (!Number.isFinite(value) || value <= 0 || value > 9999999999.99) {
      setMessage("Enter a valid budget amount.");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const response = await fetch("/api/budget", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ amount: value }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save budget");
      }

      await mutate(result, { revalidate: false });
      setIsEditing(false);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  }

  if (isLoading || spentResponse.isLoading) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-sm text-slate-400">Loading budget...</p>
      </section>
    );
  }

  if (error || spentResponse.error) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
        <p className="text-sm text-red-400">
          Unable to load budget information.
        </p>
      </section>
    );
  }

  return (
    <>
      <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-white">
              Monthly Budget
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Your spending limit for this month
            </p>
          </div>

          <button
            onClick={openEditor}
            className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-400 transition hover:bg-violet-500/20"
          >
            {budget > 0 ? "Edit Budget" : "Set Budget"}
          </button>
        </div>

        {budget > 0 ? (
          <div className="mt-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">Spent</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {currency(spent)}
                </p>
              </div>

              <p className="text-sm text-slate-400">
                of {currency(budget)}
              </p>
            </div>

            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  exceeded
                    ? "bg-red-500"
                    : percentage >= 80
                    ? "bg-amber-400"
                    : "bg-violet-500"
                }`}
                style={{ width: `${Math.min(percentage, 100)}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <span
                className={`text-xs font-medium ${
                  exceeded ? "text-red-400" : "text-slate-400"
                }`}
              >
                {exceeded
                  ? `Over budget by ${currency(spent - budget)}`
                  : `${percentage.toFixed(1)}% used`}
              </span>

              <span className="text-xs text-emerald-400">
                {exceeded
                  ? "Budget exceeded"
                  : `${currency(remaining)} left`}
              </span>
            </div>

            {exceeded && (
              <p className="mt-3 rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400">
                You have exceeded your monthly spending limit.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-5 rounded-lg border border-dashed border-slate-700 py-6 text-center">
            <p className="text-2xl">🎯</p>
            <p className="mt-2 text-sm font-medium text-slate-300">
              No monthly budget set
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Set a budget to track your spending.
            </p>
          </div>
        )}
      </section>

      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  {budget > 0 ? "Update Budget" : "Set Monthly Budget"}
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Enter your spending limit for this month.
                </p>
              </div>

              <button
                onClick={() => setIsEditing(false)}
                className="text-xl text-slate-400 hover:text-white"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <label
              htmlFor="budget-amount"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Monthly budget (₹)
            </label>

            <input
              id="budget-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 25000"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-violet-500"
            />

            {message && (
              <p className="mt-2 text-xs text-red-400">{message}</p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setIsEditing(false)}
                disabled={saving}
                className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Budget"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
