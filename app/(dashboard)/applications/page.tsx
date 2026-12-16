import { BriefcaseBusiness } from "lucide-react";

import ApplicationList from "@/components/applications/application-list";
import { requireSession } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import Application from "@/models/application.model";
import type { JobApplication } from "@/types/application";

// This page needs request-time authentication and database access.
export const instant = false;

export default async function ApplicationsPage() {
  // Require authentication before retrieving any application records.
  const session = await requireSession();

  await connectDB();

  // Always scope the query to the authenticated user.
  // Sorting and lean() keep the result read-only and ordered by newest first.
  const records = await Application.find({
    user: session.user.id,
  }).sort({ createdAt: -1 }).lean();

  // Convert MongoDB values into the serializable shape expected by the client.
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
    createdAt: application.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-8">
      {/* Page header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <BriefcaseBusiness size={16} />
            <span>Application Tracker</span>
          </div>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Keep every opportunity organized
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
            Track where you've applied, where you're progressing, and what
            still needs your attention.
          </p>
        </div>
      </section>

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total opportunities
          </p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {applications.length}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Applied</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {applications.filter((application) => application.applied).length}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Interviews</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {
              applications.filter(
                (application) => application.status === "Interview"
              ).length
            }
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">To apply</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {
              applications.filter(
                (application) => application.status === "To Apply"
              ).length
            }
          </p>
        </article>
      </section>

      {/* Application list */}
      <section className="space-y-5">
        <div>
          <h2 className="font-semibold text-slate-900">
            Your opportunities
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Search, filter, and organize all your job opportunities.
          </p>
        </div>

        <ApplicationList applications={applications} />
      </section>
    </div>
  );
}