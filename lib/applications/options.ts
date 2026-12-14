import type {
  ApplicationStatus,
  ContactType,
} from "@/types/application";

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

export const contactTypes: ContactType[] = [
  "None",
  "Recruiter",
  "Hiring Manager",
  "HR",
  "Referral",
  "Other",
];