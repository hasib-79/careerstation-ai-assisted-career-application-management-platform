import mongoose, { Schema } from "mongoose";

import type {
  CVAdditionalItem,
  CVEducation,
  CVExperience,
  CVLanguage,
  CVProfile,
  CVProject,
} from "@/types/cv";

export interface ICVProfile extends CVProfile {
  user: string;
  createdAt: Date;
  updatedAt: Date;
}

// The profile is stored once per user; generated CV versions
// will be stored independently in a separate collection.
const personalDetailsSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 150 },
    email: { type: String, required: true, trim: true, maxlength: 254 },
    location: { type: String, default: "", trim: true, maxlength: 150 },
    github: { type: String, default: "", trim: true, maxlength: 2048 },
    linkedin: { type: String, default: "", trim: true, maxlength: 2048 },
    portfolio: { type: String, default: "", trim: true, maxlength: 2048 },
  },
  { _id: false }
);

// Each repeatable CV section uses a stable ID from the application
// instead of a separate MongoDB subdocument ID.
const experienceSchema = new Schema<CVExperience>(
  {
    id: { type: String, required: true },
    company: { type: String, required: true, trim: true, maxlength: 150 },
    role: { type: String, required: true, trim: true, maxlength: 150 },
    startDate: { type: String, required: true },
    endDate: { type: String, default: "" },
    isCurrent: { type: Boolean, required: true, default: false },
    activities: {
      type: [String],
      required: true,
      default: [],
    },
  },
  { _id: false }
);

const educationSchema = new Schema<CVEducation>(
  {
    id: { type: String, required: true },
    degree: { type: String, required: true, trim: true, maxlength: 150 },
    field: { type: String, default: "", trim: true, maxlength: 150 },
    institution: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    startYear: { type: Number, required: true },
    endYear: { type: Number },
    isCurrent: { type: Boolean, required: true, default: false },
  },
  { _id: false }
);

const projectSchema = new Schema<CVProject>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    subtitle: { type: String, default: "", trim: true, maxlength: 200 },
    liveUrl: { type: String, default: "", trim: true, maxlength: 2048 },
    technologies: { type: [String], default: [] },
    description: { type: String, default: "", trim: true, maxlength: 1500 },
    contributions: { type: [String], default: [] },
  },
  { _id: false }
);

const languageSchema = new Schema<CVLanguage>(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    proficiency: {
      type: String,
      enum: [
        "Native",
        "Fluent",
        "Professional working proficiency",
        "Intermediate",
        "Basic",
      ],
    },
  },
  { _id: false }
);

const additionalItemSchema = new Schema<CVAdditionalItem>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    organization: { type: String, default: "", trim: true, maxlength: 200 },
    date: { type: String, default: "", trim: true, maxlength: 100 },
    description: { type: String, default: "", trim: true, maxlength: 1000 },
    url: { type: String, default: "", trim: true, maxlength: 2048 },
  },
  { _id: false }
);

const cvProfileSchema = new Schema<ICVProfile>(
  {
    // Better Auth user IDs are strings, so we store the owner ID as a string.
    // The unique constraint enforces one reusable CV profile per user.
    user: { type: String, required: true, unique: true },

    personalDetails: {
      type: personalDetailsSchema,
      required: true,
    },

    noProfessionalExperience: {
      type: Boolean,
      required: true,
      default: false,
    },

    experience: { type: [experienceSchema], default: [] },
    education: { type: [educationSchema], default: [] },
    projects: { type: [projectSchema], default: [] },

    // Skills are grouped by predefined categories to keep profile data
    // consistent with the CV builder and generated CV layout.
    skills: {
      "Programming Languages": { type: [String], default: [] },
      "Frameworks & Libraries": { type: [String], default: [] },
      "Databases & Data": { type: [String], default: [] },
      "Tools & Platforms": { type: [String], default: [] },
      "Core Concepts": { type: [String], default: [] },
    },

    languages: { type: [languageSchema], default: [] },
    certifications: { type: [additionalItemSchema], default: [] },
    awards: { type: [additionalItemSchema], default: [] },
    activities: { type: [additionalItemSchema], default: [] },
    openSource: { type: [additionalItemSchema], default: [] },
    volunteering: { type: [additionalItemSchema], default: [] },
  },
  { timestamps: true }
);

// Reuse the registered model during Next.js development reloads
// to avoid Mongoose OverwriteModelError.
const CVProfileModel =
  mongoose.models.CVProfile ||
  mongoose.model<ICVProfile>("CVProfile", cvProfileSchema);

export default CVProfileModel;