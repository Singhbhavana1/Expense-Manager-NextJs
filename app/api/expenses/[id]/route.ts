
import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/get-current-user";

type Props = {
  params: Promise<{ id: string }>;
};

export async function GET(
  request: NextRequest,
  { params }: Props
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { message: "Invalid expense ID" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `SELECT id, title, amount, category, expense_date
       FROM expenses
       WHERE id = $1 AND user_id = $2`,
      [id, user.id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { message: "Expense not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      expense: result.rows[0],
    });
  } catch (error) {
    console.error("Get expense error:", error);

    return NextResponse.json(
      { message: "Failed to fetch expense" },
      { status: 500 }
    );
  }
}



export async function PUT(
  request: NextRequest,
  { params }: Props
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { message: "Invalid expense ID" },
        { status: 400 }
      );
    }

    const { title, amount, category, expense_date } =
      await request.json();

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof category !== "string" ||
      !category.trim() ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      typeof expense_date !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(expense_date) ||
      Number.isNaN(Date.parse(`${expense_date}T00:00:00Z`))
    ) {
      return NextResponse.json(
        { message: "Invalid expense details" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `UPDATE expenses
       SET title = $1,
           amount = $2,
           category = $3,
           expense_date = $4,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 AND user_id = $6
       RETURNING id, title, amount, category, expense_date`,
      [
        title.trim(),
        amount,
        category.trim(),
        expense_date,
        id,
        user.id,
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { message: "Expense not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Expense updated successfully",
      expense: result.rows[0],
    });
  } catch (error) {
    console.error("Update expense error:", error);

    return NextResponse.json(
      { message: "Failed to update expense" },
      { status: 500 }
    );
  }
}




export async function DELETE(
  request: NextRequest,
  { params }: Props
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { message: "Invalid expense ID" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `DELETE FROM expenses
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, user.id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { message: "Expense not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("Delete expense error:", error);

    return NextResponse.json(
      { message: "Failed to delete expense" },
      { status: 500 }
    );
  }
}
