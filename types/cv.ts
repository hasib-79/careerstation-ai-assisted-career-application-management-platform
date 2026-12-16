
/**
 * Reusable CV profile types.
 *
 * These types describe the user's saved professional information.
 * Job-specific details, such as target role and job requirements,
 * belong to an individual CV generation request.
 */

export type CVPersonalDetails = {
  fullName: string;
  email: string;
  location: string;
  github: string;
  linkedin: string;
  portfolio: string;
};

export type CVExperience = {
  // Stable identifier used to manage repeatable experience entries.
  id: string;
  company: string;
  role: string;
  startDate: string; // YYYY-MM
  endDate: string; // YYYY-MM, empty when currently working
  isCurrent: boolean;
  activities: string[];
};

export type CVEducation = {
  id: string;
  degree: string;
  field: string;
  institution: string;
  startYear: number;
  endYear?: number;
  isCurrent: boolean;
};

export type CVProject = {
  id: string;
  title: string;
  subtitle: string;
  liveUrl: string;
  technologies: string[];
  description: string;
  contributions: string[];
};

/**
 * Defines the supported skill categories.
 * Keeping these values consistent helps organize skills
 * throughout the CV builder and generated CV.
 */
export type CVSkillCategory =
  | "Programming Languages"
  | "Frameworks & Libraries"
  | "Databases & Data"
  | "Tools & Platforms"
  | "Core Concepts";

// Maps each supported skill category to its corresponding list of skills.
export type CVSkills = Record<CVSkillCategory, string[]>;

export type CVLanguageProficiency =
  | "Native"
  | "Fluent"
  | "Professional"
  | "Intermediate"
  | "Basic";

export type CVLanguage = {
  id: string;
  name: string;
  proficiency?: CVLanguageProficiency;
};

/**
 * Shared structure for optional CV sections.
 * A single structure keeps similar repeatable sections consistent.
 */
export type CVAdditionalItem = {
  id: string;
  title: string;
  organization: string;
  date: string;
  description: string;
  url: string;
};

export type CVProfile = {
  personalDetails: CVPersonalDetails;

  // An explicit choice allows users without professional experience
  // to exclude the experience section from their CV.
  noProfessionalExperience: boolean;
  experience: CVExperience[];

  education: CVEducation[];
  projects: CVProject[];
  skills: CVSkills;
  languages: CVLanguage[];

  certifications: CVAdditionalItem[];
  awards: CVAdditionalItem[];
  activities: CVAdditionalItem[];
  openSource: CVAdditionalItem[];
  volunteering: CVAdditionalItem[];
};

/**
 * Job-specific information used when generating an individual CV.
 * This is not part of the reusable profile.
 */
export type CVGenerationInput = {
  targetRole: string;
  jobRequirements: string;
};

/**
 * Represents a saved CV version.
 * Each version retains a snapshot of the profile and generation
 * details used to create it, so later profile changes do not
 * overwrite previously saved CV content.
 */
export type CVVersion = {
  id: string;
  title: string;
  targetRole: string;
  jobRequirements: string;
  summary: string;
  profile: CVProfile;
  createdAt: string;
};
