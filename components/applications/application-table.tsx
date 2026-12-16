import {
  CalendarDays,
  UserRound,
} from "lucide-react";

import type { JobApplication } from "@/types/application";

import FollowUpBadge from "@/components/applications/follow-up-badge";

import ApplicationCard from "@/components/applications/application-card";
import ApplicationStatusBadge from "@/components/applications/application-status-badge";

type ApplicationTableProps = {
  applications: JobApplication[];
  onEdit: (application: JobApplication) => void;
  onDelete: (application: JobApplication) => void;
};

function formatDate(date?: string) {
  if (!date) {
    return "—";
  }

  // Parse date-only values at midnight to avoid timezone shifts
  // displaying a different calendar date.
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function getContactLabel(application: JobApplication) {
  if (application.contactType === "None") {
    return "No contact added";
  }

  // Prefer the person's name; fall back to the contact category
  // when no individual contact name has been provided.
  if (application.contactName) {
    return application.contactName;
  }

  return application.contactType;
}

export default function ApplicationTable({
  applications,
  onEdit,
  onDelete,
}: ApplicationTableProps) {
  if (applications.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">
        <p className="font-semibold text-slate-800">
          No applications found
        </p>

        <p className="mt-2 text-sm text-slate-500">
          Try adjusting your search or filters, or add a new opportunity.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Desktop layout: structured table with all important fields. */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-240 text-left">
            <thead className="bg-slate-50">
              <tr>
                <th
                  scope="col"
                  className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Company / Role
                </th>

                <th
                  scope="col"
                  className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Applied
                </th>

                <th
                  scope="col"
                  className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Application date
                </th>

                <th
                  scope="col"
                  className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Contact
                </th>

                <th
                  scope="col"
                  className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Status
                </th>

                <th
                  scope="col"
                  className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Follow-up
                </th>

                <th
                  scope="col"
                  className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {applications.map((application) => (
                <tr
                  key={application.id}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-800">
                      {application.company}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {application.role}
                    </p>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center gap-2 text-sm font-medium ${application.applied
                        ? "text-emerald-700"
                        : "text-slate-500"
                        }`}
                    >
                      <span
                        className={`size-2 rounded-full ${application.applied
                          ? "bg-emerald-500"
                          : "bg-slate-300"
                          }`}
                      />

                      {application.applied ? "Yes" : "No"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">
                    {formatDate(application.applicationDate)}
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <UserRound
                        size={15}
                        className="shrink-0 text-slate-400"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-700">
                          {getContactLabel(application)}
                        </p>

                        {application.contactType !== "None" && (
                          <p className="mt-0.5 text-xs text-slate-400">
                            {application.contactType}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    {/* Reuse shared badge components to keep status and follow-up indicators consistent across the application. */}
                    <ApplicationStatusBadge
                      status={application.status}
                    />
                  </td>

                  <td className="px-4 py-3">
                    {application.followUpDate ? (
                      <div className="flex flex-col items-start gap-1">
                        <span className="text-sm text-slate-400">
                          {formatDate(application.followUpDate)}
                        </span>

                        <FollowUpBadge followUpDate={application.followUpDate} />
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </td>

                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => onEdit(application)}
                      aria-label={`Edit ${application.company} application`}
                      className="cursor-pointer min-h-9 rounded-lg px-3 text-sm font-medium text-indigo-600 transition hover:bg-indigo-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(application)}
                      aria-label={`Delete ${application.company} application`}
                      className="cursor-pointer min-h-9 rounded-lg px-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile and tablet layout: vertically arranged application cards. */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:hidden">
        {applications.map((application) => (
          <ApplicationCard
            key={application.id}
            application={application}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </>
  );
}