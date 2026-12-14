
import type { CVProfile } from "@/types/cv";

/**
 * Returns a fresh empty profile for a new CV Builder session.
 */
export function createEmptyCVProfile(): CVProfile {
  return {
    personalDetails: {
      fullName: "",
      email: "",
      location: "",
      github: "",
      linkedin: "",
      portfolio: "",
    },
    noProfessionalExperience: false,
    experience: [],
    education: [],
    projects: [],
    skills: {
      "Programming Languages": [],
      "Frameworks & Libraries": [],
      "Databases & Data": [],
      "Tools & Platforms": [],
      "Core Concepts": [],
    },
    languages: [],
    certifications: [],
    awards: [],
    activities: [],
    openSource: [],
    volunteering: [],
  };
}
