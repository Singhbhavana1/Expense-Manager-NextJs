
import { NextRequest, NextResponse } from "next/server";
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
      `SELECT
        amount,
        TO_CHAR(month, 'YYYY-MM-DD') AS month
       FROM monthly_budgets
       WHERE user_id = $1
       AND month = DATE_TRUNC('month', CURRENT_DATE)::date`,
      [user.id]
    );

    return NextResponse.json({
      budget: result.rows[0]
        ? {
            amount: Number(result.rows[0].amount),
            month: result.rows[0].month,
          }
        : null,
    });
  } catch (error) {
    console.error("Get budget error:", error);

    return NextResponse.json(
      { message: "Failed to fetch budget" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const amount = Number(body.amount);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > 9999999999.99
    ) {
      return NextResponse.json(
        { message: "Please enter a valid budget amount" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO monthly_budgets (user_id, amount, month)
       VALUES ($1, $2, DATE_TRUNC('month', CURRENT_DATE)::date)
       ON CONFLICT (user_id, month)
       DO UPDATE SET
         amount = EXCLUDED.amount,
         updated_at = CURRENT_TIMESTAMP
       RETURNING amount, TO_CHAR(month, 'YYYY-MM-DD') AS month`,
      [user.id, amount]
    );

    return NextResponse.json(
      {
        message: "Budget saved successfully",
        budget: {
          amount: Number(result.rows[0].amount),
          month: result.rows[0].month,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Save budget error:", error);

    return NextResponse.json(
      { message: "Failed to save budget" },
      { status: 500 }
    );
  }
}
