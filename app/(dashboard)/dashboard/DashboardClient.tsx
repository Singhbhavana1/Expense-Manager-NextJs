
"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/app/contexts/AuthContext";
import useSWR from "swr";
import MonthlyExpenseChart from "./MonthlyExpenseChart";
import BudgetCard from "./BudgetCard";
type DashboardData = {
  summary: {
    totalExpenses: number;
    monthlyExpenses: number;
    totalTransactions: number;
  };
  recentExpenses: {
    id: number | string;
    title: string;
    amount: number | string;
    category: string;
    expense_date: string;
  }[];
  categoryBreakdown: {
    category: string;
    total: number;
  }[];
};

const fetcher = async (url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to load dashboard data");
  }

  return response.json();
};

function currency(amount: number | string) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(amount));
}

function formatDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

const categoryIcons: Record<string, string> = {
  Food: "🍔",
  Travel: "✈️",
  Shopping: "🛍️",
  Bills: "💡",
  Health: "❤️",
  Education: "📚",
  Entertainment: "🎬",
  Other: "📦",
};
export default function DashboardPage({
  initialData,
}: {
  initialData: DashboardData;
}) {
  const router = useRouter();
const { user, loading, expenseSummary } = useAuth();

  const {
    data,
    error,
    isLoading: dashboardLoading,
  } = useSWR<DashboardData>(
    user ? "/api/dashboard/summary" : null,
    fetcher,
    {
     refreshInterval: 30000,
  revalidateOnFocus: true,
  fallbackData: initialData,
    }
  );

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  if (loading || (user && dashboardLoading)) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Loading dashboard...
      </div>
    );
  }

 const summary = expenseSummary ?? data?.summary;

  const totalCategoryAmount =
    data?.categoryBreakdown.reduce(
      (sum, item) => sum + Number(item.total),
      0
    ) || 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Header */}
    
{/* Header */}

{/* Page Heading */}




      <main className="mx-auto max-w-[1500px] space-y-6 px-5 py-6 sm:px-8">
        {/* Welcome Section */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-sm font-medium text-violet-400">
              OVERVIEW
            </p>

            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome, {user?.name || "User"}!
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Here's what's happening with your expenses.
            </p>
          </div>

          <button
            onClick={() => router.push("/expenses")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/20 transition hover:bg-violet-500"
          >
            <span className="text-lg">+</span>
            Add Expense
          </button>
        </section>

        {/* Error */}
        {error && (
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            Unable to load dashboard data. Please refresh the page.
          </div>
        )}

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {/* Total Expenses */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 transition hover:border-violet-500/40">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-400">
                Total Expenses
              </p>

              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-lg">
                ₹
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-tight text-violet-400">
              {currency(summary?.totalExpenses ?? 0)}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              All-time spending
            </p>
          </div>

          {/* This Month */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 transition hover:border-emerald-500/40">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-400">
                This Month
              </p>

              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-lg">
                📅
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-tight text-emerald-400">
              {currency(summary?.monthlyExpenses ?? 0)}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Current month's spending
            </p>
          </div>

          {/* Transactions */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 transition hover:border-blue-500/40 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-400">
                Total Transactions
              </p>

              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-lg">
                📋
              </span>
            </div>

            <h3 className="mt-4 text-2xl font-bold tracking-tight text-blue-400">
              {summary?.totalTransactions ?? 0}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Recorded expenses
            </p>
          </div>
        </section>

        {/* Main Dashboard Content */}
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-5">
          {/* Recent Expenses */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 xl:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">
                  Recent Expenses
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Your latest transactions
                </p>
              </div>

              <button
                onClick={() => router.push("/expenses")}
                className="text-sm font-medium text-violet-400 transition hover:text-violet-300"
              >
                View All →
              </button>
            </div>

            <div className="space-y-2">
              {data?.recentExpenses.length ? (
                data.recentExpenses.map((expense) => (
                  <div
                    key={expense.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-slate-950/50 px-3 py-3 transition hover:border-slate-700"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-lg">
                        {categoryIcons[expense.category] || "📦"}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-100">
                          {expense.title}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {expense.category} ·{" "}
                          {formatDate(expense.expense_date)}
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-violet-400">
                      {currency(expense.amount)}
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-slate-700 py-10 text-center">
                  <p className="text-2xl">🧾</p>

                  <p className="mt-2 text-sm font-medium text-slate-300">
                    No expenses yet
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Add your first expense to get started.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-5 xl:col-span-2">
            <div className="mb-5">
              <h3 className="text-base font-semibold">
                Category Breakdown
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Spending by category
              </p>
            </div>

            {data?.categoryBreakdown.length ? (
              <div className="space-y-5">
                {data.categoryBreakdown.map((item) => {
                  const percentage =
                    totalCategoryAmount > 0
                      ? (Number(item.total) / totalCategoryAmount) * 100
                      : 0;

                  return (
                    <div key={item.category}>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span>
                            {categoryIcons[item.category] || "📦"}
                          </span>

                          <span className="text-sm text-slate-300">
                            {item.category}
                          </span>
                        </div>

                        <span className="text-sm font-semibold text-slate-200">
                          {currency(item.total)}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-purple-400 transition-all duration-500"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <p className="mt-1 text-right text-[11px] text-slate-500">
                        {percentage.toFixed(1)}%
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-48 flex-col items-center justify-center text-center">
                <span className="text-3xl">📊</span>

                <p className="mt-3 text-sm text-slate-300">
                  No category data available
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Your spending breakdown will appear here.
                </p>
              </div>
            )}
          </div>
        </section>
        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <MonthlyExpenseChart />
          <BudgetCard />
        </section>

        {/* Footer */}
        <footer className="border-t border-slate-800 pt-4 text-center text-xs text-slate-600">
          Expense Manager · Track your money smarter.
        </footer>
      </main>
    </div>
  );
}
