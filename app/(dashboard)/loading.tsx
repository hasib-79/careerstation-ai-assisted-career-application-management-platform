// Reusable placeholder that mimics the shape of content while it loads.
function Skeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-slate-200 ${className ?? ""}`}
    />
  );
}

// Matches the layout of a dashboard statistic card.
function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="size-10 rounded-lg" />
      </div>

      <Skeleton className="mt-4 h-9 w-16" />
      <Skeleton className="mt-2 h-3 w-36" />
    </div>
  );
}

// Provides separate desktop-table and mobile-card placeholders
// to match the responsive layout of the actual recent applications section.
function RecentApplicationsSkeleton() {
  return (
    <section className="min-w-0 xl:col-span-2">
      <div className="mb-5">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-2 h-4 w-64 max-w-full" />
      </div>

      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <div className="flex gap-6 border-b border-slate-100 bg-slate-50 px-5 py-3">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-16" />
          <Skeleton className="h-3 w-16" />
        </div>

        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-6 border-b border-slate-100 px-5 py-4 last:border-b-0"
          >
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-lg" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 max-w-full" />
                <Skeleton className="mt-2 h-3 w-44 max-w-full" />
              </div>
            </div>
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </div>

      <div className="space-y-3 md:hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="flex items-start gap-3">
              <Skeleton className="size-10 shrink-0 rounded-lg" />
              <div className="min-w-0 flex-1">
                <Skeleton className="h-4 w-32 max-w-full" />
                <Skeleton className="mt-2 h-3 w-40 max-w-full" />
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-3 w-36" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="space-y-8"
    >
      {/* Announces the loading state to assistive technologies. */}
      <span className="sr-only">Loading dashboard...</span>

      {/* Dashboard heading */}
      <section>
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-8 w-72 max-w-full sm:h-9" />
        <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      </section>

      {/* Statistics */}
      <section
        aria-hidden="true"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </section>

      {/* Follow-up overview */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-2 h-4 w-64 max-w-full" />

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="rounded-lg bg-slate-50 p-4">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="mt-4 h-4 w-36 max-w-full" />
              <Skeleton className="mt-2 h-3 w-24" />
            </div>
          ))}
        </div>
      </section>

      {/* Recent applications and sidebar cards */}
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <RecentApplicationsSkeleton />

        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <Skeleton className="size-10 rounded-lg" />
            <Skeleton className="mt-4 h-5 w-48 max-w-full" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-4/5" />
            <Skeleton className="mt-5 h-10 w-full rounded-lg" />
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex gap-3">
              <Skeleton className="size-10 shrink-0 rounded-lg" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-3 h-4 w-full" />
                <Skeleton className="mt-2 h-4 w-4/5" />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}