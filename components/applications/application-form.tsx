
"use client";

import { useState } from "react";
import { X } from "lucide-react";

import type {
  ApplicationStatus,
  ContactType,
  JobApplication,
} from "@/types/application";

import {
  applicationStatuses,
  contactTypes,
} from "@/lib/applications/options";

type ApplicationFormProps = {
  application?: JobApplication;
  onSubmit: (application: JobApplication) => Promise<void>;
  onClose: () => void;
};

type FormErrors = {
  company?: string;
  role?: string;
  applicationDate?: string;
  jobUrl?: string;
  followUpDate?: string;
};

type FormValues = {
  company: string;
  role: string;
  applied: boolean;
  applicationDate: string;
  contactType: ContactType;
  contactName: string;
  contactDetails: string;
  status: ApplicationStatus;
  jobUrl: string;
  followUpDate: string;
  notes: string;
};

// Shared defaults keep the create form and missing edit fields consistent.
const emptyForm: FormValues = {
  company: "",
  role: "",
  applied: false,
  applicationDate: "",
  contactType: "None",
  contactName: "",
  contactDetails: "",
  status: "To Apply",
  jobUrl: "",
  followUpDate: "",
  notes: "",
};

export default function ApplicationForm({
  application,
  onSubmit,
  onClose,
}: ApplicationFormProps) {
  // Populate the form from an existing application when editing;
  // otherwise, initialize every field with its default value.
  const [form, setForm] = useState<FormValues>(() => ({
    company: application?.company ?? emptyForm.company,
    role: application?.role ?? emptyForm.role,
    applied: application?.applied ?? emptyForm.applied,
    applicationDate:
      application?.applicationDate ?? emptyForm.applicationDate,
    contactType: application?.contactType ?? emptyForm.contactType,
    contactName: application?.contactName ?? emptyForm.contactName,
    contactDetails:
      application?.contactDetails ?? emptyForm.contactDetails,
    status: application?.status ?? emptyForm.status,
    jobUrl: application?.jobUrl ?? emptyForm.jobUrl,
    followUpDate: application?.followUpDate ?? emptyForm.followUpDate,
    notes: application?.notes ?? emptyForm.notes,
  }));

  const [errors, setErrors] = useState<FormErrors>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const isEditing = Boolean(application);

  // Generic field updates preserve the relationship between each field's
  // key and its corresponding value type, avoiding mismatched assignments.
  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K]
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    // Clear the relevant validation error as the user corrects the field.
    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  }

  // Keep the submission checkbox and application status synchronized.
  function handleAppliedChange(applied: boolean) {
    setForm((current) => ({
      ...current,
      applied,
      status: applied
        ? current.status === "To Apply"
          ? "Applied"
          : current.status
        : "To Apply",
      applicationDate: applied
        ? current.applicationDate
        : "",
    }));
  }

  // Any status other than To Apply represents an opportunity that has
  // progressed beyond the unsubmitted stage.
  function handleStatusChange(status: ApplicationStatus) {
    setForm((current) => {
      const applied = status !== "To Apply";

      return {
        ...current,
        status,
        applied,
        applicationDate: applied
          ? current.applicationDate
          : "",
      };
    });
  }

  function validateForm(): boolean {
    const nextErrors: FormErrors = {};

    if (!form.company.trim()) {
      nextErrors.company = "Company name is required.";
    }

    if (!form.role.trim()) {
      nextErrors.role = "Job role is required.";
    }

    // An application date is mandatory only after submission is recorded.
    if (form.applied && !form.applicationDate) {
      nextErrors.applicationDate =
        "Enter the date you submitted your application.";
    }

    if (form.jobUrl.trim()) {
      try {
        const url = new URL(form.jobUrl);

        // Accept only web URLs rather than other URL protocols.
        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        nextErrors.jobUrl = "Enter a valid URL starting with http:// or https://.";
      }
    }

    // Date inputs use YYYY-MM-DD, so string comparison preserves
    // chronological ordering without converting values into Date objects.
    if (
      form.applicationDate &&
      form.followUpDate &&
      form.followUpDate < form.applicationDate
    ) {
      nextErrors.followUpDate =
        "Follow-up date cannot be earlier than the application date.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }


  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Prevent duplicate submissions and stop if client-side validation fails.
    if (isSubmitting || !validateForm()) {
      return;
    }

    // Normalize optional fields and preserve the original ID and creation
    // timestamp when editing instead of treating the record as new.
    const updatedApplication: JobApplication = {
      id: application?.id ?? crypto.randomUUID(),
      company: form.company.trim(),
      role: form.role.trim(),
      applied: form.applied,
      applicationDate: form.applied
        ? form.applicationDate
        : undefined,
      contactType: form.contactType,
      contactName: form.contactName.trim() || undefined,
      contactDetails: form.contactDetails.trim() || undefined,
      status: form.status,
      jobUrl: form.jobUrl.trim() || undefined,
      followUpDate: form.followUpDate || undefined,
      notes: form.notes.trim() || undefined,
      createdAt: application?.createdAt ?? new Date().toISOString(),
    };

    setIsSubmitting(true);
    setSubmitError("");

    try {
      // Delegate persistence to the parent component, which handles the API request.
      await onSubmit(updatedApplication);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }


  const inputClass =
    "min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (
          event.target === event.currentTarget &&
          !isSubmitting
        ) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="application-form-title"
        className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-xl sm:max-w-2xl sm:rounded-2xl"
      >
        {/* Keep the form heading visible while the fields scroll. */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="application-form-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditing ? "Edit application" : "Add application"}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update the details of this opportunity."
                : "Add a job opportunity to your tracker."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close application form"
            className="flex size-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="min-h-0 overflow-y-auto"
        >
          <div className="space-y-6 px-5 py-5 sm:px-6">
            {/* Required opportunity details */}
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Opportunity details
              </h3>

              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
                >
                  {submitError}
                </div>
              )}

              <div>
                <label htmlFor="company" className={labelClass}>
                  Company name <span className="text-rose-500">*</span>
                </label>

                <input
                  id="company"
                  value={form.company}
                  onChange={(event) =>
                    updateField("company", event.target.value)
                  }
                  placeholder="e.g. Google"
                  className={`${inputClass} ${errors.company ? "border-rose-500" : ""
                    }`}
                  aria-invalid={Boolean(errors.company)}
                  aria-describedby={
                    errors.company ? "company-error" : undefined
                  }
                />

                {errors.company && (
                  <p id="company-error" className="mt-1 text-xs text-rose-600">
                    {errors.company}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="role" className={labelClass}>
                  Job role <span className="text-rose-500">*</span>
                </label>

                <input
                  id="role"
                  value={form.role}
                  onChange={(event) =>
                    updateField("role", event.target.value)
                  }
                  placeholder="e.g. Frontend Developer"
                  className={`${inputClass} ${errors.role ? "border-rose-500" : ""
                    }`}
                  aria-invalid={Boolean(errors.role)}
                  aria-describedby={
                    errors.role ? "role-error" : undefined
                  }
                />

                {errors.role && (
                  <p id="role-error" className="mt-1 text-xs text-rose-600">
                    {errors.role}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="jobUrl" className={labelClass}>
                  Job posting URL
                </label>

                <input
                  id="jobUrl"
                  type="url"
                  value={form.jobUrl}
                  onChange={(event) =>
                    updateField("jobUrl", event.target.value)
                  }
                  placeholder="https://example.com/jobs/123"
                  className={`${inputClass} ${errors.jobUrl ? "border-rose-500" : ""
                    }`}
                  aria-invalid={Boolean(errors.jobUrl)}
                />

                {errors.jobUrl && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.jobUrl}
                  </p>
                )}
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Application submission and hiring stage */}
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Application progress
              </h3>

              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3">
                <input
                  type="checkbox"
                  checked={form.applied}
                  onChange={(event) =>
                    handleAppliedChange(event.target.checked)
                  }
                  className="mt-0.5 size-4 accent-indigo-600"
                />

                <span>
                  <span className="block text-sm font-medium text-slate-800">
                    I have submitted this application
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    Mark this opportunity as applied.
                  </span>
                </span>
              </label>

              {form.applied && (
                <div>
                  <label htmlFor="applicationDate" className={labelClass}>
                    Application date <span className="text-rose-500">*</span>
                  </label>

                  <input
                    id="applicationDate"
                    type="date"
                    value={form.applicationDate}
                    onChange={(event) =>
                      updateField("applicationDate", event.target.value)
                    }
                    className={`${inputClass} ${errors.applicationDate ? "border-rose-500" : ""
                      }`}
                    aria-invalid={Boolean(errors.applicationDate)}
                  />

                  {errors.applicationDate && (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.applicationDate}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label htmlFor="status" className={labelClass}>
                  Current status
                </label>

                <select
                  id="status"
                  value={form.status}
                  onChange={(event) =>
                    handleStatusChange(
                      event.target.value as ApplicationStatus
                    )
                  }
                  className={inputClass}
                >
                  {applicationStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <p className="mt-1 text-xs text-slate-500">
                  Selecting a status other than To Apply marks the opportunity
                  as applied.
                </p>
              </div>

              <div>
                <label htmlFor="followUpDate" className={labelClass}>
                  Follow-up date
                </label>

                <input
                  id="followUpDate"
                  type="date"
                  value={form.followUpDate}
                  onChange={(event) =>
                    updateField("followUpDate", event.target.value)
                  }
                  className={`${inputClass} ${errors.followUpDate ? "border-rose-500" : ""
                    }`}
                  aria-invalid={Boolean(errors.followUpDate)}
                />

                {errors.followUpDate && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.followUpDate}
                  </p>
                )}
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Optional contact information */}
            <section className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Contact information
              </h3>

              <div>
                <label htmlFor="contactType" className={labelClass}>
                  Contact type
                </label>

                <select
                  id="contactType"
                  value={form.contactType}
                  onChange={(event) =>
                    updateField(
                      "contactType",
                      event.target.value as ContactType
                    )
                  }
                  className={inputClass}
                >
                  {contactTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>

              {form.contactType !== "None" && (
                <>
                  <div>
                    <label htmlFor="contactName" className={labelClass}>
                      Contact name
                    </label>

                    <input
                      id="contactName"
                      value={form.contactName}
                      onChange={(event) =>
                        updateField("contactName", event.target.value)
                      }
                      placeholder="e.g. Sarah Ahmed"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="contactDetails" className={labelClass}>
                      Contact details
                    </label>

                    <input
                      id="contactDetails"
                      value={form.contactDetails}
                      onChange={(event) =>
                        updateField("contactDetails", event.target.value)
                      }
                      placeholder="Email, LinkedIn profile, or other details"
                      className={inputClass}
                    />
                  </div>
                </>
              )}
            </section>

            <div className="border-t border-slate-100" />

            {/* Optional notes */}
            <section>
              <label htmlFor="notes" className={labelClass}>
                Notes
              </label>

              <textarea
                id="notes"
                rows={4}
                value={form.notes}
                onChange={(event) =>
                  updateField("notes", event.target.value)
                }
                placeholder="Add interview notes, application details, or reminders..."
                className={`${inputClass} min-h-24 resize-y`}
              />
            </section>
          </div>

          {/* Keep actions accessible at the bottom of the form. */}
          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="min-h-11 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-11 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save changes"
                  : "Add application"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
