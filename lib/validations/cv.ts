import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => {
      if (!value) return true;

      try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid HTTP or HTTPS URL." }
  );

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, {
  message: "Use the YYYY-MM format.",
});

const experienceSchema = z
  .object({
    id: z.string().min(1),
    company: z.string().trim().min(1, "Company is required.").max(150),
    role: z.string().trim().min(1, "Role is required.").max(150),
    startDate: monthSchema,
    endDate: z.string(),
    isCurrent: z.boolean(),
    activities: z
      .array(z.string().trim().min(1, "Activity cannot be empty.").max(500))
      .min(1, "Add at least one activity."),
  })
  .superRefine((experience, context) => {
    if (experience.isCurrent) {
      if (experience.endDate !== "") {
        context.addIssue({
          code: "custom",
          path: ["endDate"],
          message: "Leave the end date empty for a current role.",
        });
      }
      return;
    }

    const endDateResult = monthSchema.safeParse(experience.endDate);

    if (!endDateResult.success) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "Enter an end date in YYYY-MM format.",
      });
    } else if (experience.endDate < experience.startDate) {
      context.addIssue({
        code: "custom",
        path: ["endDate"],
        message: "End date cannot be before the start date.",
      });
    }
  });

const educationSchema = z
  .object({
    id: z.string().min(1),
    degree: z.string().trim().min(1, "Degree is required.").max(150),
    field: z.string().trim().max(150),
    institution: z
      .string()
      .trim()
      .min(1, "Institution is required.")
      .max(200),
    startYear: z.number().int().min(1950).max(2100),
    endYear: z.number().int().min(1950).max(2100).optional(),
    isCurrent: z.boolean(),
  })
  .superRefine((education, context) => {
    if (education.isCurrent && education.endYear !== undefined) {
      context.addIssue({
        code: "custom",
        path: ["endYear"],
        message: "A current education entry should not have an end year.",
      });
    }

    if (!education.isCurrent && education.endYear === undefined) {
      context.addIssue({
        code: "custom",
        path: ["endYear"],
        message: "Enter an end year or mark this education as current.",
      });
    }

    if (
      education.endYear !== undefined &&
      education.endYear < education.startYear
    ) {
      context.addIssue({
        code: "custom",
        path: ["endYear"],
        message: "End year cannot be before the start year.",
      });
    }
  });

const projectSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Project title is required.").max(150),
  subtitle: z.string().trim().max(200),
  liveUrl: optionalUrlSchema,
  technologies: z.array(z.string().trim().min(1).max(80)),
  description: z.string().trim().max(1500),
  contributions: z.array(
    z.string().trim().min(1, "Contribution cannot be empty.").max(500)
  ),
});

const additionalItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1, "Title is required.").max(150),
  organization: z.string().trim().max(200),
  date: z.string().trim().max(100),
  description: z.string().trim().max(1000),
  url: optionalUrlSchema,
});

const languageSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1, "Language name is required.").max(80),
  proficiency: z
    .enum([
      "Native",
      "Fluent",
      "Professional working proficiency",
      "Intermediate",
      "Basic",
    ])
    .optional(),
});

export const cvProfileSchema = z
  .object({
    personalDetails: z.object({
      fullName: z.string().trim().min(1, "Full name is required.").max(150),
      email: z.string().trim().email("Enter a valid email address.").max(254),
      location: z.string().trim().max(150),
      github: optionalUrlSchema,
      linkedin: optionalUrlSchema,
      portfolio: optionalUrlSchema,
    }),

    noProfessionalExperience: z.boolean(),
    experience: z.array(experienceSchema),
    education: z.array(educationSchema),
    projects: z.array(projectSchema),

    skills: z.object({
      "Programming Languages": z.array(z.string().trim().min(1).max(80)),
      "Frameworks & Libraries": z.array(z.string().trim().min(1).max(80)),
      "Databases & Data": z.array(z.string().trim().min(1).max(80)),
      "Tools & Platforms": z.array(z.string().trim().min(1).max(80)),
      "Core Concepts": z.array(z.string().trim().min(1).max(80)),
    }),

    languages: z.array(languageSchema),
    certifications: z.array(additionalItemSchema),
    awards: z.array(additionalItemSchema),
    activities: z.array(additionalItemSchema),
    openSource: z.array(additionalItemSchema),
    volunteering: z.array(additionalItemSchema),
  })
  .superRefine((profile, context) => {
    if (profile.noProfessionalExperience && profile.experience.length > 0) {
      context.addIssue({
        code: "custom",
        path: ["experience"],
        message:
          "Remove experience entries when 'No professional experience' is selected.",
      });
    }
  });

export const cvGenerationInputSchema = z.object({
  targetRole: z
    .string()
    .trim()
    .min(1, "Target job role is required.")
    .max(150),
  jobRequirements: z
    .string()
    .trim()
    .min(1, "Job requirements are required.")
    .max(10000),
});

export const cvVersionCreateSchema = z.object({
  profile: cvProfileSchema,
  generationInput: cvGenerationInputSchema,
  summary: z.string().trim().min(1).max(1500),
});

export type CVVersionCreateInput = z.infer<
  typeof cvVersionCreateSchema
>;

export type CVProfileInput = z.infer<typeof cvProfileSchema>;
export type CVGenerationInputData = z.infer<
  typeof cvGenerationInputSchema
>;