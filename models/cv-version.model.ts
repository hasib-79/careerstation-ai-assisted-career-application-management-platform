import mongoose, { Schema } from "mongoose";

import type { CVProfile } from "@/types/cv";

export interface ICVVersion {
  user: string;
  title: string;
  targetRole: string;
  jobRequirements: string;
  summary: string;
  profile: CVProfile;
  createdAt: Date;
  updatedAt: Date;
}

const cvVersionSchema = new Schema<ICVVersion>(
  {
    // The Better Auth user ID ensures each version belongs to one user.
    user: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    targetRole: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    jobRequirements: {
      type: String,
      required: true,
      maxlength: 10000,
    },

    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1500,
    },

    // Store a complete copy of the profile at generation time.
    // This snapshot is independent of the reusable CV profile, so
    // future profile edits do not change previously saved CV versions.
    profile: {
      type: Schema.Types.Mixed,
      required: true,
    },
  },
  {
    // Automatically maintains createdAt and updatedAt timestamps.
    timestamps: true,
  }
);

// Supports user-scoped retrieval while keeping the newest versions first.
cvVersionSchema.index({ user: 1, createdAt: -1 });

// Reuse the registered model during Next.js development reloads
// to avoid Mongoose OverwriteModelError.
const CVVersionModel =
  mongoose.models.CVVersion ||
  mongoose.model<ICVVersion>("CVVersion", cvVersionSchema);

export default CVVersionModel;