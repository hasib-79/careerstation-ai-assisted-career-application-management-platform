
import mongoose, { Schema } from "mongoose";

import type {
  ApplicationStatus,
  ContactType,
} from "@/types/application";

// Represents the structure of an application document in MongoDB.
export interface IApplication {
  user: string;
  company: string;
  role: string;
  applied: boolean;
  applicationDate?: string;
  contactType: ContactType;
  contactName?: string;
  contactDetails?: string;
  status: ApplicationStatus;
  jobUrl?: string;
  followUpDate?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Validates strict YYYY-MM-DD dates, including calendar validity.
 * The ISO round-trip check prevents JavaScript from accepting
 * invalid dates by automatically rolling them into the next month.
 */
function isValidDateString(value?: string): boolean {
  if (!value) return false;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

const applicationSchema = new Schema<IApplication>(
  {
    // Associates each application with its owner.
    user: {
      type: String,
      required: true,
    },

    company: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      maxlength: 150,
    },

    role: {
      type: String,
      required: [true, "Job role is required"],
      trim: true,
      maxlength: 150,
    },

    applied: {
      type: Boolean,
      required: true,
      default: false,
    },

    applicationDate: {
      type: String,
    },

    contactType: {
      type: String,
      enum: [
        "None",
        "Recruiter",
        "Hiring Manager",
        "HR",
        "Referral",
        "Other",
      ],
      default: "None",
    },

    contactName: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    contactDetails: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    status: {
      type: String,
      enum: [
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
      ],
      required: true,
      default: "To Apply",
    },

    jobUrl: {
      type: String,
      trim: true,
      maxlength: 2048,
    },

    followUpDate: {
      type: String,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
    },
  },
  {
    // Automatically maintains createdAt and updatedAt timestamps.
    timestamps: true,
  }
);

// Enforces consistency between application status and applied state,
// and validates date formats and date relationships.
applicationSchema.pre("validate", function () {
  if (this.status === "To Apply" && this.applied) {
    this.invalidate(
      "applied",
      "Applications with To Apply status must not be marked as applied."
    );
  }

  if (this.status !== "To Apply" && !this.applied) {
    this.invalidate(
      "applied",
      "Applications with this status must be marked as applied."
    );
  }

  if (this.applied && !this.applicationDate) {
    this.invalidate(
      "applicationDate",
      "Application date is required when applied."
    );
  }

  if (!this.applied && this.applicationDate) {
    this.invalidate(
      "applicationDate",
      "Application date must not be provided when not applied."
    );
  }

  if (
    this.applicationDate &&
    !isValidDateString(this.applicationDate)
  ) {
    this.invalidate(
      "applicationDate",
      "Application date must be a valid date in YYYY-MM-DD format."
    );
  }

  if (
    this.followUpDate &&
    !isValidDateString(this.followUpDate)
  ) {
    this.invalidate(
      "followUpDate",
      "Follow-up date must be a valid date in YYYY-MM-DD format."
    );
  }

  if (
    this.applicationDate &&
    this.followUpDate &&
    isValidDateString(this.applicationDate) &&
    isValidDateString(this.followUpDate) &&
    this.followUpDate < this.applicationDate
  ) {
    this.invalidate(
      "followUpDate",
      "Follow-up date cannot precede application date."
    );
  }
});

// Speeds up common queries scoped to a particular user.
// Compound indexes support filtering and sorting without scanning
// every application document in the collection.
applicationSchema.index({ user: 1, createdAt: -1 });
applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, followUpDate: 1 });

// Reuses the existing model when available, preventing
// OverwriteModelError during Next.js development reloads.
const Application =
  mongoose.models.Application ||
  mongoose.model<IApplication>("Application", applicationSchema);

export default Application;
