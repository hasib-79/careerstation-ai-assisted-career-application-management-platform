
import { Search, SlidersHorizontal } from "lucide-react";

import type { ApplicationStatus } from "@/types/application";
import { applicationStatuses } from "@/lib/applications/options";

export type AppliedFilter = "All" | "Applied" | "Not Applied";
export type SortOption = "Newest" | "Oldest";

type ApplicationFiltersProps = {
  search: string;
  status: ApplicationStatus | "All";
  applied: AppliedFilter;
  sort: SortOption;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: ApplicationStatus | "All") => void;
  onAppliedChange: (value: AppliedFilter) => void;
  onSortChange: (value: SortOption) => void;
};

export default function ApplicationFilters({
  search,
  status,
  applied,
  sort,
  onSearchChange,
  onStatusChange,
  onAppliedChange,
  onSortChange,
}: ApplicationFiltersProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
        {/* Search */}
        <div className="relative min-w-0 flex-1">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search company or job role..."
            aria-label="Search applications by company or job role"
            className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:flex">
          <div className="min-w-0">
            <label
              htmlFor="status-filter"
              className="mb-1.5 block text-xs font-medium text-slate-500"
            > 
              Status
            </label>

            <select
              id="status-filter"
              value={status}
              onChange={(event) =>
                // Keep the selected value aligned with the application's status type.
                onStatusChange(
                  event.target.value as ApplicationStatus | "All"
                )
              }
              className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:min-w-36"
            >
              <option value="All">All statuses</option>

              {applicationStatuses.map((applicationStatus) => (
                <option
                  key={applicationStatus}
                  value={applicationStatus}
                >
                  {applicationStatus}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="applied-filter"
              className="mb-1.5 block text-xs font-medium text-slate-500"
            >
              Applied
            </label>

            <select
              id="applied-filter"
              value={applied}
              onChange={(event) =>
                // Restrict the selection to the supported applied-filter options.
                onAppliedChange(event.target.value as AppliedFilter)
              }
              className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:min-w-36"
            >
              <option value="All">All opportunities</option>
              <option value="Applied">Applied</option>
              <option value="Not Applied">Not applied</option>
            </select>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="sort-filter"
              className="mb-1.5 block text-xs font-medium text-slate-500"
            >
              Sort by date
            </label>

            <select
              id="sort-filter"
              value={sort}
              onChange={(event) =>
                // Keep sorting limited to the two supported date orders.
                onSortChange(event.target.value as SortOption)
              }
              className="min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:min-w-36"
            >
              <option value="Newest">Newest first</option>
              <option value="Oldest">Oldest first</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
        <SlidersHorizontal size={14} />
        Search and combine filters to find specific opportunities.
      </div>
    </div>
  );
}
