
import { redirect } from "next/navigation";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/get-current-user";
import DashboardClient from "./DashboardClient";

export default async function DashboardData() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const [summaryResult, recentResult, categoryResult] =
    await Promise.all([
      pool.query(
        `SELECT
          COALESCE(SUM(amount), 0) AS total_expenses,
          COALESCE(
            SUM(amount) FILTER (
              WHERE DATE_TRUNC('month', expense_date) =
              DATE_TRUNC('month', CURRENT_DATE)
            ),
            0
          ) AS monthly_expenses,
          COUNT(*) AS total_transactions
        FROM expenses
        WHERE user_id = $1`,
        [user.id]
      ),

      pool.query(
        `SELECT id, title, amount, category, expense_date
         FROM expenses
         WHERE user_id = $1
         ORDER BY expense_date DESC, id DESC
         LIMIT 5`,
        [user.id]
      ),

      pool.query(
        `SELECT category, SUM(amount) AS total
         FROM expenses
         WHERE user_id = $1
         GROUP BY category
         ORDER BY total DESC`,
        [user.id]
      ),
    ]);

  const summary = summaryResult.rows[0];

  const initialData = {
    summary: {
      totalExpenses: Number(summary.total_expenses),
      monthlyExpenses: Number(summary.monthly_expenses),
      totalTransactions: Number(summary.total_transactions),
    },

    recentExpenses: recentResult.rows.map((item) => ({
      ...item,
      id: String(item.id),
    })),

    categoryBreakdown: categoryResult.rows.map((item) => ({
      category: item.category,
      total: Number(item.total),
    })),
  };

  return <DashboardClient initialData={initialData} />;
}
