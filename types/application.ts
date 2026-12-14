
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

export type ContactType =
  | "None"
  | "Recruiter"
  | "Hiring Manager"
  | "HR"
  | "Referral"
  | "Other";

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
