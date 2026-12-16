
import {
  CalendarDays,
  UserRound,
} from "lucide-react";

import type { JobApplication } from "@/types/application";
import ApplicationStatusBadge from "@/components/applications/application-status-badge";

import FollowUpBadge from "@/components/applications/follow-up-badge";

type ApplicationCardProps = {
  application: JobApplication;
  onEdit: (application: JobApplication) => void;
  onDelete: (application: JobApplication) => void;
};

function formatDate(date?: string) {
  if (!date) {
    return "Not applied yet";
  }

  // Appending the time avoids date shifting when parsing a date-only value.
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default function ApplicationCard({
  application,
  onEdit,
  onDelete
}: ApplicationCardProps) {
  // Build a readable contact label while accounting for missing contact details.
  const contactLabel =
    application.contactType === "None"
      ? "No contact added"
      : application.contactName
        ? `${application.contactName} · ${application.contactType}`
        : application.contactType;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      {/* Company information and current application status */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-slate-900">
            {application.company}
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            {application.role}
          </p>
        </div>

        <ApplicationStatusBadge status={application.status} />
      </div>

      {/* Application details */}
      <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <CalendarDays size={16} />
            Application date
          </span>

          <span className="text-right font-medium text-slate-700">
            {formatDate(application.applicationDate)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-slate-500">
            <UserRound size={16} />
            Contact
          </span>

          <span className="max-w-[60%] truncate text-right font-medium text-slate-700">
            {contactLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-slate-500">Application submitted</span>

          <span
            className={`font-medium ${application.applied
              ? "text-emerald-700"
              : "text-slate-500"
              }`}
          >
            {application.applied ? "Yes" : "No"}
          </span>
        </div>
      </div>

      {/* Show follow-up information only when a follow-up date exists. */}
      {application.followUpDate && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">
            Follow-up: {formatDate(application.followUpDate)}
          </span>

          <FollowUpBadge followUpDate={application.followUpDate} />
        </div>
      )}

      <div className="mt-4 border-t border-slate-100 pt-3 space-y-1">
        <button
          type="button"
          onClick={() => onEdit(application)}
          aria-label={`Edit ${application.company} application`}
          className="min-h-10 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
        >
          Edit application
        </button>

        <button
          type="button"
          onClick={() => onDelete(application)}
          aria-label={`Delete ${application.company} application`}
          className="min-h-10 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
        >
          Delete
        </button>
      </div>
    </article>
  );
}
