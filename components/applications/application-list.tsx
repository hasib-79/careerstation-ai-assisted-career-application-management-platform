
"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";

import type {
  ApplicationStatus,
  JobApplication,
} from "@/types/application";

import ApplicationFilters, {
  type AppliedFilter,
  type SortOption,
} from "@/components/applications/application-filters";

import ApplicationTable from "@/components/applications/application-table";
import ApplicationForm from "@/components/applications/application-form";

type ApplicationListProps = {
  applications: JobApplication[];
};

type ApiResponse = {
  message?: string;
  error?: string;
  application?: JobApplication;
};

const ITEMS_PER_PAGE = 10;

export default function ApplicationList({
  applications: initialApplications,
}: ApplicationListProps) {
  // Maintain a client-side copy so successful API operations can update
  // the displayed records without requiring a full page reload.
  const [applications, setApplications] = useState(initialApplications);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ApplicationStatus | "All">("All");
  const [applied, setApplied] = useState<AppliedFilter>("All");
  const [sort, setSort] = useState<SortOption>("Newest");

  const [currentPage, setCurrentPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingApplication, setEditingApplication] =
    useState<JobApplication | undefined>();

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  // Return to the first page whenever filters change so the user
  // does not remain on a page that may no longer contain results.
  useEffect(() => {
    setCurrentPage(1);
  }, [search, status, applied, sort]);

  // Recalculate the filtered and sorted list only when its dependencies change.
  const filteredApplications = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    const results = applications.filter((application) => {
      const matchesSearch =
        application.company.toLowerCase().includes(searchTerm) ||
        application.role.toLowerCase().includes(searchTerm);

      const matchesStatus =
        status === "All" || application.status === status;

      const matchesApplied =
        applied === "All" ||
        (applied === "Applied" && application.applied) ||
        (applied === "Not Applied" && !application.applied);

      return matchesSearch && matchesStatus && matchesApplied;
    });

    return results.sort((a, b) => {
      const aDate = a.applicationDate
        ? new Date(a.applicationDate).getTime()
        : null;

      const bDate = b.applicationDate
        ? new Date(b.applicationDate).getTime()
        : null;

      // Keep records without application dates at the bottom.
      if (aDate === null && bDate === null) return 0;
      if (aDate === null) return 1;
      if (bDate === null) return -1;

      return sort === "Newest" ? bDate - aDate : aDate - bDate;
    });
  }, [applications, search, status, applied, sort]);

  // Calculate pagination from the filtered result count, not the full list.
  const totalPages = Math.ceil(
    filteredApplications.length / ITEMS_PER_PAGE
  );

  // Slice the filtered list to display only the records for the current page.
  const paginatedApplications = filteredApplications.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Keep the current page valid if deleting a record empties the last page.
  useEffect(() => {
    setCurrentPage((page) => Math.min(page, Math.max(totalPages, 1)));
  }, [totalPages]);

  // Handle responses that do not contain valid JSON without breaking
  // the rest of the component's error-handling flow.
  async function readApiResponse(response: Response): Promise<ApiResponse> {
    return response.json().catch(() => ({}));
  }

  // Support the different error response formats returned by the API.
  function getErrorMessage(data: ApiResponse, fallback: string) {
    return data.message || data.error || fallback;
  }

  async function handleFormSubmit(updatedApplication: JobApplication) {
    setActionError("");

    const isEditing = Boolean(editingApplication);

    // Send empty strings for optional fields so PATCH can clear previously saved values.
    const { id } = updatedApplication;

    const applicationData = {
      company: updatedApplication.company,
      role: updatedApplication.role,
      applied: updatedApplication.applied,
      applicationDate: updatedApplication.applicationDate ?? "",
      contactType: updatedApplication.contactType,
      contactName: updatedApplication.contactName ?? "",
      contactDetails: updatedApplication.contactDetails ?? "",
      status: updatedApplication.status,
      jobUrl: updatedApplication.jobUrl ?? "",
      followUpDate: updatedApplication.followUpDate ?? "",
      notes: updatedApplication.notes ?? "",
    };

    // Use the record-specific endpoint for edits and the collection endpoint
    // for new applications.
    const response = await fetch(
      isEditing ? `/api/applications/${id}` : "/api/applications",
      {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(applicationData),
      }
    );

    const data = await readApiResponse(response);

    if (!response.ok) {
      throw new Error(
        getErrorMessage(data, "Unable to save the application. Please try again.")
      );
    }

    // Use the server-returned record so the UI reflects the persisted data.
    if (!data.application) {
      throw new Error("The server did not return the saved application.");
    }

    const savedApplication = data.application;

    setApplications((current) => {
      if (isEditing) {
        // Replace only the matching record when editing.
        return current.map((application) =>
          application.id === savedApplication.id
            ? savedApplication
            : application
        );
      }

      // Add newly created applications to the beginning of the list.
      return [savedApplication, ...current];
    });

    closeForm();
  }

  function openAddForm() {
    setActionError("");
    setEditingApplication(undefined);
    setIsFormOpen(true);
  }

  function openEditForm(application: JobApplication) {
    setActionError("");
    setEditingApplication(application);
    setIsFormOpen(true);
  }

  // Clear the selected record as well as closing the form so the next
  // time it opens, it starts in the correct add or edit mode.
  function closeForm() {
    setIsFormOpen(false);
    setEditingApplication(undefined);
  }

  async function handleDeleteApplication(application: JobApplication) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the application for ${application.role} at ${application.company}?`
    );

    // Avoid starting another deletion while one is already in progress.
    if (!confirmed || deletingId) return;

    setDeletingId(application.id);
    setActionError("");

    try {
      const response = await fetch(
        `/api/applications/${application.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await readApiResponse(response);

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            "Unable to delete the application. Please try again."
          )
        );
      }

      // Remove the record from the UI only after the server confirms deletion.
      setApplications((current) =>
        current.filter((item) => item.id !== application.id)
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting the application."
      );
    } finally {
      // Release the deletion lock whether the request succeeds or fails.
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Manage your opportunities and keep track of every stage.
        </p>

        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Plus size={18} />
          Add application
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
        >
          {actionError}
        </div>
      )}

      <ApplicationFilters
        search={search}
        status={status}
        applied={applied}
        sort={sort}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
        onAppliedChange={setApplied}
        onSortChange={setSort}
      />

      <p className="text-sm text-slate-500" aria-live="polite">
        Showing{" "}
        <span className="font-semibold text-slate-800">
          {filteredApplications.length}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-800">
          {applications.length}
        </span>{" "}
        opportunities
      </p>

      <ApplicationTable
        applications={paginatedApplications}
        onEdit={openEditForm}
        onDelete={handleDeleteApplication}
      />

      {totalPages > 1 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-4 sm:flex-row">
          <p className="text-sm text-gray-500">
            Showing{" "}
            {(currentPage - 1) * ITEMS_PER_PAGE + 1}–
            {Math.min(
              currentPage * ITEMS_PER_PAGE,
              filteredApplications.length
            )}{" "}
            of {filteredApplications.length} applications
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.max(page - 1, 1))
              }
              disabled={currentPage === 1}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="px-2 text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(page + 1, totalPages)
                )
              }
              disabled={currentPage === totalPages}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {isFormOpen && (
        <ApplicationForm
          application={editingApplication}
          onSubmit={handleFormSubmit}
          onClose={closeForm}
        />
      )}
    </div>
  );
}
