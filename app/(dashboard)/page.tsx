// Dashboard data requires request-time authentication and database access.
export const instant = false;

import type { ReactNode } from "react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FilePlus2,
  TrendingUp,
} from "lucide-react";

import FollowUpOverview from "@/components/applications/follow-up-overview";
import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/auth-guard";
import Application from "@/models/application.model";
import type { JobApplication } from "@/types/application";

// Shared badge that applies consistent styling to each application status.
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Interview: "bg-violet-50 text-violet-700 ring-violet-600/20",
    Applied: "bg-blue-50 text-blue-700 ring-blue-600/20",
    Assessment: "bg-amber-50 text-amber-700 ring-amber-600/20",
    Offer: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    Rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${styles[status] ?? "bg-slate-100 text-slate-600 ring-slate-500/20"
        }`}
    >
      {status}
    </span>
  );
}

// Shared heading for dashboard sections.
function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      </div>

      {action}
    </div>
  );
}

// Parse date-only values at midnight to avoid displaying a different day
// because of timezone conversion.
function formatDate(date: string) {
  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      year: "numeric",
    }
  );
}

// Build a compact company identifier for the recent-application avatar.
function getInitials(company: string) {
  return company
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

const avatarColors = [
  "bg-violet-100 text-violet-700",
  "bg-sky-100 text-sky-700",
  "bg-rose-100 text-rose-700",
  "bg-emerald-100 text-emerald-700",
];

export default async function DashboardPage() {
  // Require authentication before accessing any user-specific dashboard data.
  const session = await requireSession();

  await connectDB();

  // Fetch only this user's applications, with the newest records first.
  // lean() returns plain objects instead of full Mongoose documents.
  const records = await Application.find({
    user: session.user.id,
  })
    .sort({ createdAt: -1 })
    .lean();

  // Convert MongoDB values into the plain data shape expected by components.
  const applications: JobApplication[] = records.map((application) => ({
    id: application._id.toString(),
    company: application.company,
    role: application.role,
    applied: application.applied,
    applicationDate: application.applicationDate,
    contactType: application.contactType,
    contactName: application.contactName,
    contactDetails: application.contactDetails,
    status: application.status,
    jobUrl: application.jobUrl,
    followUpDate: application.followUpDate,
    notes: application.notes,
    createdAt: new Date(application.createdAt).toISOString(),
  }));

  // Count submitted applications rather than including opportunities still marked "To Apply".
  const totalApplications = applications.filter(
    (application) => application.applied
  ).length;

  const interviewCount = applications.filter(
    (application) => application.status === "Interview"
  ).length;

  const offerCount = applications.filter(
    (application) => application.status === "Offer"
  ).length;

  // Applied and Viewed applications are treated as awaiting an employer response.
  const awaitingResponseCount = applications.filter(
    (application) =>
      application.status === "Applied" || application.status === "Viewed"
  ).length;

  const stats = [
    {
      label: "Total applications",
      value: totalApplications,
      detail: "Across all job opportunities",
      icon: TrendingUp,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Interviews",
      value: interviewCount,
      detail: "Keep preparing",
      icon: CalendarDays,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Offers received",
      value: offerCount,
      detail: "A step forward",
      icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Awaiting response",
      value: awaitingResponseCount,
      detail: "Applications in progress",
      icon: Clock3,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  // The database query is newest-first, so the first four are the latest records.
  // Add presentation-only values without changing the underlying application data.
  const recentApplications = applications.slice(0, 4).map((application, index) => ({
    ...application,
    initials: getInitials(application.company),
    color: avatarColors[index % avatarColors.length],
    date: formatDate(
      application.applicationDate ?? application.createdAt
    ),
  }));

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Your job search, at a glance
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Keep your applications organized and make every opportunity count.
          </p>
        </div>
      </section>

      <section
        aria-label="Application statistics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              key={stat.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <span
                  className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${stat.iconClass}`}
                >
                  <Icon size={20} />
                </span>
              </div>

              <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
            </article>
          );
        })}
      </section>

      {/* Reuse the shared follow-up component with the same user-scoped data. */}
      <FollowUpOverview applications={applications} />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <section className="min-w-0 xl:col-span-2">
          <SectionHeading
            title="Recent applications"
            description="A quick look at your latest opportunities."
            action={
              <a
                href="/applications"
                className="inline-flex min-h-9 items-center gap-1 rounded-md text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                View all <ArrowRight size={16} />
              </a>
            }
          />

          {recentApplications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="font-medium text-slate-900">
                No applications yet
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Add your first opportunity to see it here.
              </p>
              <a
                href="/applications"
                className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
              >
                Go to Application Tracker <ArrowRight size={16} />
              </a>
            </div>
          ) : (
            <>
              {/* Tablet and desktop: show applications in a structured table. */}
              <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Company / role
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Date
                        </th>
                        <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Status
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {recentApplications.map((application) => (
                        <tr
                          key={application.id}
                          className="transition hover:bg-slate-50/70"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <span
                                className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${application.color}`}
                              >
                                {application.initials}
                              </span>

                              <div className="min-w-0">
                                <p className="font-semibold text-slate-800">
                                  {application.company}
                                </p>
                                <p className="mt-0.5 text-sm text-slate-500">
                                  {application.role}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500">
                            {application.date}
                          </td>

                          <td className="px-4 py-4">
                            <StatusBadge status={application.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile: use cards instead of squeezing the table onto a narrow screen. */}
              <div className="space-y-3 md:hidden">
                {recentApplications.map((application) => (
                  <article
                    key={application.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`flex size-10 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${application.color}`}
                      >
                        {application.initials}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-800">
                          {application.company}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {application.role}
                        </p>
                      </div>

                      <StatusBadge status={application.status} />
                    </div>

                    <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                      Application date: {application.date}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        <div className="space-y-6">
          <section className="overflow-hidden rounded-xl border border-indigo-100 bg-white shadow-sm">
            <div className="p-5">
              <span className="flex size-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <FilePlus2 size={21} />
              </span>

              <h2 className="mt-4 text-base font-semibold text-slate-900">
                Make your next application count
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create a CV tailored to a specific role and keep each version
                organized in one place.
              </p>

              <a
                href="/cv-builder"
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Create a tailored CV <ArrowRight size={17} />
              </a>
            </div>

            <div className="flex items-center gap-2 border-t border-indigo-100 bg-indigo-50/60 px-5 py-3 text-xs text-indigo-800">
              <CheckCircle2 size={15} />
              Keep your CV versions organized
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <TrendingUp size={20} />
              </span>

              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Small steps add up
                </h2>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Record each opportunity and follow-up so nothing gets lost
                  in your job search.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>

      <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
        Your job search deserves a little organization.
      </footer>
    </div>
  );
}
