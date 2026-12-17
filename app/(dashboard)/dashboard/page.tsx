
import { Suspense } from "react";
import DashboardData from "./DashboardData";

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-slate-200" />
          <div className="h-4 w-64 rounded-lg bg-slate-100" />
        </div>
        <div className="h-10 w-32 rounded-lg bg-slate-200" />
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="rounded-xl border border-slate-200 p-5">
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="mt-4 h-8 w-36 rounded bg-slate-200" />
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-64 rounded-xl border border-slate-200 bg-slate-100" />
        <div className="h-64 rounded-xl border border-slate-200 bg-slate-100" />
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardData />
    </Suspense>
  );
}
