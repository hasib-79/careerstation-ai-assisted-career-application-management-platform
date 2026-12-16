import { z } from "zod";

// Keep these values aligned with the application's existing TypeScript types.
const applicationStatuses = [
  "To Apply",
  "Applied",
  "Viewed",
  "Shortlisted",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
  "Withdrawn",
  "Closed",
] as const;

const contactTypes = [
  "None",
  "Recruiter",
  "Hiring Manager",
  "HR",
  "Referral",
  "Other",
] as const;

// Accept an empty form field as undefined for optional values.
// This lets browser form inputs use empty strings without treating them
// as meaningful values in the validated application data.
function optionalText(maxLength: number) {
  return z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().trim().max(maxLength).optional()
  );
}

// Validate actual calendar dates in YYYY-MM-DD format.
// Checking the resulting UTC date prevents invalid dates such as February 30.
function isValidDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) return false;

  const [, year, month, day] = match;
  const date = new Date(
    Date.UTC(Number(year), Number(month) - 1, Number(day))
  );

  return (
    date.getUTCFullYear() === Number(year) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCDate() === Number(day)
  );
}

// Normalize empty date fields before applying calendar-date validation.
const optionalDate = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().refine(isValidDate, "Enter a valid date.").optional()
);

// Restrict external job links to HTTP(S) URLs rather than accepting
// arbitrary URL schemes.
const optionalUrl = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z
    .string()
    .trim()
    .max(2048)
    .url("Enter a valid URL.")
    .refine(
      (value) => value.startsWith("https://") || value.startsWith("http://"),
      "URL must use HTTP or HTTPS."
    )
    .optional()
);

const applicationFieldsSchema = z.object({
  company: z.string().trim().min(1, "Company name is required.").max(150),

  role: z.string().trim().min(1, "Job role is required.").max(150),

  applied: z.boolean(),

  applicationDate: optionalDate,

  contactType: z.enum(contactTypes).default("None"),

  contactName: optionalText(100),

  contactDetails: optionalText(200),

  status: z.enum(applicationStatuses),

  jobUrl: optionalUrl,

  followUpDate: optionalDate,

  notes: optionalText(2000),
});

// Validate relationships between fields in addition to their individual values.
export const applicationSchema = applicationFieldsSchema.superRefine((data, ctx) => {
  // An application marked as submitted must have an application date.
  if (data.applied && !data.applicationDate) {
    ctx.addIssue({
      code: "custom",
      path: ["applicationDate"],
      message: "Application date is required for submitted applications.",
    });
  }

  // Keep application status and applied state consistent.
  if (data.status === "To Apply" && data.applied) {
    ctx.addIssue({
      code: "custom",
      path: ["status"],
      message: "Applications marked To Apply cannot be submitted.",
    });
  }

  if (data.status !== "To Apply" && !data.applied) {
    ctx.addIssue({
      code: "custom",
      path: ["applied"],
      message: "Submitted applications must have applied enabled.",
    });
  }

  // Do not allow a follow-up date before the application date.
  if (
    data.applicationDate &&
    data.followUpDate &&
    data.followUpDate < data.applicationDate
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["followUpDate"],
      message: "Follow-up date cannot be before the application date.",
    });
  }

  if (!data.applied && data.applicationDate) {
    ctx.addIssue({
      code: "custom",
      path: ["applicationDate"],
      message: "Application date must be empty when not applied.",
    });
  }
});

// PATCH requests can contain only the fields being changed.
// Full cross-field validation happens after merging with the existing record.
export const applicationUpdateSchema =
  applicationFieldsSchema.partial();

export type ApplicationInput = z.infer<typeof applicationSchema>;
export type ApplicationUpdateInput = z.infer<
  typeof applicationUpdateSchema
>;