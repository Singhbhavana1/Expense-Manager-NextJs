
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

async function testConnection() {
  try {
    // Import database only after loading environment variables
    const { default: pool } = await import("./db");

    const result = await pool.query("SELECT NOW()");

    console.log("Database connected successfully!");
    console.log("Current database time:", result.rows[0].now);

    await pool.end();
  } catch (error) {
    console.error("Database connection failed:", error);
  }
}

testConnection();
