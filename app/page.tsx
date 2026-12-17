
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold text-violet-400">
          Expense<span className="text-white">Manager</span>
        </h1>

        <div className="flex gap-4">
          <Link
            href="/login"
            className="rounded-lg border border-slate-700 px-5 py-2 hover:bg-slate-800"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="rounded-lg bg-violet-600 px-5 py-2 font-medium hover:bg-violet-700"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <section className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
        <p className="mb-5 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-sm text-violet-300">
          Smart Personal Finance Management
        </p>

        <h2 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
          Take Control of Your
          <span className="block text-violet-400">
            Money & Expenses
          </span>
        </h2>

        <p className="mt-6 max-w-xl text-lg text-slate-400">
          Track your expenses, manage your budget, and understand
          where your money goes — all in one place.
        </p>

        <Link
          href="/register"
          className="mt-9 rounded-xl bg-violet-600 px-8 py-4 font-semibold hover:bg-violet-700"
        >
          Start Managing Expenses →
        </Link>
      </section>
    </main>
  );
}
