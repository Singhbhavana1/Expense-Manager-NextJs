
import { NextResponse } from "next/server";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/get-current-user";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Total expenses, monthly expenses and transaction count
    const summaryResult = await pool.query(
      `SELECT
        COALESCE(SUM(amount), 0) AS total_expenses,
        COALESCE(
          SUM(amount) FILTER (
            WHERE expense_date >= DATE_TRUNC('month', CURRENT_DATE)
            AND expense_date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
          ),
          0
        ) AS monthly_expenses,
        COUNT(*) AS total_transactions
      FROM expenses
      WHERE user_id = $1`,
      [user.id]
    );

    // Latest 5 expenses
    const recentResult = await pool.query(
      `SELECT
        id,
        title,
        amount,
        category,
        TO_CHAR(expense_date, 'YYYY-MM-DD') AS expense_date
      FROM expenses
      WHERE user_id = $1
      ORDER BY expense_date DESC, created_at DESC
      LIMIT 5`,
      [user.id]
    );

    // Category-wise spending
    const categoryResult = await pool.query(
      `SELECT
        category,
        SUM(amount) AS total
      FROM expenses
      WHERE user_id = $1
      GROUP BY category
      ORDER BY total DESC`,
      [user.id]
    );

    const summary = summaryResult.rows[0];

    return NextResponse.json({
      summary: {
        totalExpenses: Number(summary.total_expenses),
        monthlyExpenses: Number(summary.monthly_expenses),
        totalTransactions: Number(summary.total_transactions),
      },
      recentExpenses: recentResult.rows,
      categoryBreakdown: categoryResult.rows.map((item) => ({
        category: item.category,
        total: Number(item.total),
      })),
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);

    return NextResponse.json(
      { message: "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}
