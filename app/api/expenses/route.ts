
import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { getCurrentUser } from "@/lib/get-current-user";

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const startDate = searchParams.get("startDate") || "";
    const endDate = searchParams.get("endDate") || "";

    // Validate date filters
    if (
      (startDate && !isValidDate(startDate)) ||
      (endDate && !isValidDate(endDate))
    ) {
      return NextResponse.json(
        { message: "Invalid date format" },
        { status: 400 }
      );
    }

    if (startDate && endDate && startDate > endDate) {
      return NextResponse.json(
        { message: "Start date cannot be after end date" },
        { status: 400 }
      );
    }

    const page = Math.max(
      1,
      Number.parseInt(searchParams.get("page") || "1", 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(
        1,
        Number.parseInt(searchParams.get("limit") || "10", 10) || 10
      )
    );

    const offset = (page - 1) * limit;

    const queryParams = [
      user.id,
      `%${search}%`,
      category || null,
      startDate || null,
      endDate || null,
    ];

    // Fetch filtered expenses
    const result = await pool.query(
      `SELECT id, title, amount, category, expense_date, created_at
       FROM expenses
       WHERE user_id = $1
       AND title ILIKE $2
       AND ($3::text IS NULL OR category = $3)
       AND ($4::date IS NULL OR expense_date >= $4::date)
       AND ($5::date IS NULL OR expense_date <= $5::date)
       ORDER BY expense_date DESC, id DESC
       LIMIT $6 OFFSET $7`,
      [...queryParams, limit, offset]
    );

    // Count filtered expenses
    const countResult = await pool.query(
      `SELECT COUNT(*)
       FROM expenses
       WHERE user_id = $1
       AND title ILIKE $2
       AND ($3::text IS NULL OR category = $3)
       AND ($4::date IS NULL OR expense_date >= $4::date)
       AND ($5::date IS NULL OR expense_date <= $5::date)`,
      queryParams
    );

    const total = Number(countResult.rows[0].count);

    return NextResponse.json({
      expenses: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get expenses error:", error);

    return NextResponse.json(
      { message: "Failed to fetch expenses" },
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

    const { title, amount, category, expense_date } =
      await request.json();

    if (!title || !amount || !category || !expense_date) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      title.trim().length > 150 ||
      typeof category !== "string" ||
      !category.trim() ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0 ||
      !isValidDate(expense_date)
    ) {
      return NextResponse.json(
        { message: "Invalid expense details" },
        { status: 400 }
      );
    }

    const result = await pool.query(
      `INSERT INTO expenses
       (user_id, title, amount, category, expense_date)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, title, amount, category, expense_date`,
      [
        user.id,
        title.trim(),
        amount,
        category.trim(),
        expense_date,
      ]
    );

    return NextResponse.json(
      {
        message: "Expense added successfully",
        expense: result.rows[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add expense error:", error);

    return NextResponse.json(
      { message: "Failed to add expense" },
      { status: 500 }
    );
  }
}
