
/**
 * Supported stages of a job application throughout the recruitment process.
 * Using a union type prevents invalid status values across the application.
 */
export type ApplicationStatus =
  | "To Apply"
  | "Applied"
  | "Viewed"
  | "Shortlisted"
  | "Assessment"
  | "Interview"
  | "Offer"
  | "Rejected"
  | "Withdrawn"
  | "Closed";

/** Defines the available contact roles associated with a job opportunity. */
export type ContactType =
  | "None"
  | "Recruiter"
  | "Hiring Manager"
  | "HR"
  | "Referral"
  | "Other";

/**
 * Represents a job application and the information needed to track
 * its progress, associated contacts, and follow-up activities.
 */
export interface JobApplication {
  id: string;
  company: string;
  role: string;

  // Indicates whether the user has submitted an application.
  applied: boolean;
  applicationDate?: string;

  contactType: ContactType;
  contactName?: string;
  contactDetails?: string;

  status: ApplicationStatus;

  // Optional information that helps users manage each opportunity.
  jobUrl?: string;
  followUpDate?: string;
  notes?: string;

  createdAt: string;
}
