import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3 } from "lucide-react";

import type { JobApplication } from "@/types/application";
import { getFollowUpStatus } from "@/lib/applications/follow-up";

type FollowUpOverviewProps = {
  applications: JobApplication[];
};

type FollowUpGroup = {
  title: string;
  description: string;
  status: "Overdue" | "Today" | "Upcoming";
  applications: JobApplication[];
};

function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function FollowUpOverview({
  applications,
}: FollowUpOverviewProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Define the seven-day window used to limit the Upcoming group.
  const nextWeek = new Date(today);
  nextWeek.setDate(nextWeek.getDate() + 7);

  // Keep only applications with follow-up dates and sort them chronologically.
  const followUpApplications = applications
    .filter((application) => application.followUpDate)
    .sort((a, b) =>
      a.followUpDate!.localeCompare(b.followUpDate!)
    );

  // Build separate groups using the shared follow-up status utility
  // so dashboard categories follow the same date rules as other components.
  const groups: FollowUpGroup[] = [
    {
      title: "Overdue",
      description: "Follow-ups that need your attention",
      status: "Overdue",
      applications: followUpApplications.filter(
        (application) =>
          getFollowUpStatus(application.followUpDate) === "Overdue"
      ),
    },
    {
      title: "Due today",
      description: "Follow up with these companies today",
      status: "Today",
      applications: followUpApplications.filter(
        (application) =>
          getFollowUpStatus(application.followUpDate) === "Today"
      ),
    },
    {
      title: "Upcoming",
      description: "Follow-ups scheduled for the next 7 days",
      status: "Upcoming",
      applications: followUpApplications.filter((application) => {
        const status = getFollowUpStatus(application.followUpDate);

        if (status !== "Upcoming") return false;

        // Exclude follow-ups beyond the dashboard's seven-day preview window.
        const date = new Date(`${application.followUpDate}T00:00:00`);

        return date <= nextWeek;
      }),
    },
  ];

  // Count only applications included in the three dashboard groups.
  const totalFollowUps = groups.reduce(
    (total, group) => total + group.applications.length,
    0
  );

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            Follow-up Overview
          </h2>
          <p className="text-sm text-gray-500">
            Keep track of your follow-up schedule.
          </p>
        </div>

        <Link
          href="/applications"
          className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          View applications
          <ArrowRight size={16} />
        </Link>
      </div>

      {totalFollowUps === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center">
          <CalendarDays className="mx-auto mb-3 text-gray-400" size={28} />
          <h3 className="font-medium text-gray-900">
            No follow-ups scheduled
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Add follow-up dates to your applications to keep track of them here.
          </p>
          <Link
            href="/applications"
            className="mt-4 inline-flex text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Go to Application Tracker
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {groups.map((group) => (
            <div
              key={group.status}
              className="rounded-xl border border-gray-200 bg-white p-4"
            >
              <div className="mb-4 flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {group.title}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {group.description}
                  </p>
                </div>

                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">
                  {group.applications.length}
                </span>
              </div>

              {group.applications.length === 0 ? (
                <p className="py-4 text-sm text-gray-400">
                  Nothing to show here.
                </p>
              ) : (
                <div className="space-y-3">
                  {/* Show up to four records per group to keep the dashboard preview compact. */}
                  {group.applications.slice(0, 4).map((application) => (
                    <Link
                      key={application.id}
                      href="/applications"
                      className="block rounded-lg border border-gray-100 p-3 transition hover:border-gray-300 hover:bg-gray-50"
                    >
                      <p className="truncate text-sm font-medium text-gray-900">
                        {application.company}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-gray-500">
                        {application.role}
                      </p>

                      <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                        {group.status === "Overdue" ? (
                          <Clock3 size={13} />
                        ) : (
                          <CalendarDays size={13} />
                        )}
                        {formatDate(application.followUpDate!)}
                      </div>
                    </Link>
                  ))}

                  {/* Link to the full tracker when a group contains more than the preview limit. */}
                  {group.applications.length > 4 && (
                    <Link
                      href="/applications"
                      className="block pt-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      +{group.applications.length - 4} more
                    </Link>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}