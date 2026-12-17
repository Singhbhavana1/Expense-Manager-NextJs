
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

    const result = await pool.query(
      `WITH months AS (
        SELECT generate_series(
          DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '5 months',
          DATE_TRUNC('month', CURRENT_DATE),
          INTERVAL '1 month'
        ) AS month
      )
      SELECT
        TO_CHAR(months.month, 'Mon') AS month,
        COALESCE(SUM(expenses.amount), 0) AS total
      FROM months
      LEFT JOIN expenses
        ON DATE_TRUNC('month', expenses.expense_date) = months.month
        AND expenses.user_id = $1
      GROUP BY months.month
      ORDER BY months.month`,
      [user.id]
    );

    return NextResponse.json({
      monthlyExpenses: result.rows.map((item) => ({
        month: item.month,
        total: Number(item.total),
      })),
    });
  } catch (error) {
    console.error("Monthly analytics error:", error);

    return NextResponse.json(
      { message: "Failed to load monthly analytics" },
      { status: 500 }
    );
  }
}
