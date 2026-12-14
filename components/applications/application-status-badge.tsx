
import type { ApplicationStatus } from "@/types/application";

type ApplicationStatusBadgeProps = {
  status: ApplicationStatus;
};

// Centralized styles ensure a status looks the same wherever it appears.
const statusStyles: Record<ApplicationStatus, string> = {
  "To Apply": "bg-slate-100 text-slate-700 ring-slate-500/20",
  Applied: "bg-blue-50 text-blue-700 ring-blue-600/20",
  Viewed: "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
  Shortlisted: "bg-violet-50 text-violet-700 ring-violet-600/20",
  Assessment: "bg-amber-50 text-amber-700 ring-amber-600/20",
  Interview: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  Offer: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
  Withdrawn: "bg-orange-50 text-orange-700 ring-orange-600/20",
  Closed: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

export default function ApplicationStatusBadge({
  status,
}: ApplicationStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[status]}`}
    >
      {status}
    </span>
  );
}
