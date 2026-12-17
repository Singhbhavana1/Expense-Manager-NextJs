
"use client";

import useSWR from "swr";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

type MonthlyData = {
  monthlyExpenses: {
    month: string;
    total: number;
  }[];
};

const fetcher = async (url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Failed to load monthly expenses");
  }

  return response.json();
};

function currency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export default function MonthlyExpenseChart() {
  const { data, error, isLoading } = useSWR<MonthlyData>(
    "/api/dashboard/monthly",
    fetcher
  );

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/80 p-5">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-white">
            Monthly Spending
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Expense trend over the last 6 months
          </p>
        </div>

        <span className="rounded-lg bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-400">
          6 Months
        </span>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          Loading chart...
        </div>
      ) : error ? (
        <div className="flex h-64 items-center justify-center text-sm text-red-400">
          Unable to load monthly expenses.
        </div>
      ) : !data?.monthlyExpenses?.length ? (
        <div className="flex h-64 items-center justify-center text-sm text-slate-500">
          No expense data available.
        </div>
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data.monthlyExpenses}
              margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
            >
              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                tick={{ fill: "#94a3b8", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tickFormatter={currency}
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                cursor={{ fill: "rgba(139, 92, 246, 0.08)" }}
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "10px",
                  color: "#fff",
                }}
                formatter={(value) => [
                  `₹${Number(value).toLocaleString("en-IN")}`,
                  "Expenses",
                ]}
              />

              <Bar
                dataKey="total"
                fill="#8b5cf6"
                radius={[5, 5, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
