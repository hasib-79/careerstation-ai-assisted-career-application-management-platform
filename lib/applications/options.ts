import type {
  ApplicationStatus,
  ContactType,
} from "@/types/application";

// Centralized status options used across application forms and filters.
export const applicationStatuses: ApplicationStatus[] = [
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
];

// Available contact roles for recording who the applicant communicates with.
export const contactTypes: ContactType[] = [
  "None",
  "Recruiter",
  "Hiring Manager",
  "HR",
  "Referral",
  "Other",
];