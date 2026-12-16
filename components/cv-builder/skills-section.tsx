
"use client";

import { useState } from "react";
import type { KeyboardEvent } from "react";

import type { CVSkillCategory, CVSkills } from "@/types/cv";

// Common skill names help identify space-separated entries without
// accidentally splitting multi-word skills such as "Tailwind CSS".
const skillOptions: Record<CVSkillCategory, string[]> = {
  "Programming Languages": [
    "JavaScript",
    "TypeScript",
    "Python",
    "Java",
    "C",
    "C++",
    "C#",
    "PHP",
    "Ruby",
    "Go",
    "Rust",
    "Kotlin",
    "Swift",
    "Dart",
    "SQL",
  ],
  "Frameworks & Libraries": [
    "Next.js",
    "React",
    "React Native",
    "Vue.js",
    "Angular",
    "Node.js",
    "Express.js",
    "NestJS",
    "Spring Boot",
    "Laravel",
    "Django",
    "Flask",
    "FastAPI",
    "Tailwind CSS",
    "Bootstrap",
    "Sass",
    "Redux Toolkit",
    "Zustand",
    "Mongoose",
    "Prisma",
  ],
  "Databases & Data": [
    "MongoDB",
    "MySQL",
    "PostgreSQL",
    "SQLite",
    "Redis",
    "Firebase",
    "Supabase",
    "Microsoft SQL Server",
    "Oracle Database",
  ],
  "Tools & Platforms": [
    "Git",
    "GitHub",
    "GitLab",
    "Docker",
    "Postman",
    "VS Code",
    "Visual Studio",
    "Linux",
    "Vercel",
    "Netlify",
    "AWS",
    "Microsoft Azure",
    "Google Cloud",
    "Figma",
    "Jira",
  ],
  "Core Concepts": [
    "Data Structures",
    "Algorithms",
    "Object-Oriented Programming",
    "Functional Programming",
    "REST APIs",
    "GraphQL",
    "Database Design",
    "Authentication",
    "Authorization",
    "Responsive Design",
    "System Design",
    "Software Testing",
    "Problem Solving",
    "Version Control",
  ],
};

const skillCategories: CVSkillCategory[] = [
  "Programming Languages",
  "Frameworks & Libraries",
  "Databases & Data",
  "Tools & Platforms",
  "Core Concepts",
];

const skillPlaceholders: Record<CVSkillCategory, string> = {
  "Programming Languages": "e.g. C, C++, Python, Java",
  "Frameworks & Libraries": "e.g. Next.js, Spring Boot, Laravel",
  "Databases & Data": "e.g. MongoDB, MySQL, PostgreSQL",
  "Tools & Platforms": "e.g. Git, GitHub, Docker",
  "Core Concepts": "e.g. REST APIs, Data Structures, OOP",
};

type SkillsSectionProps = {
  skills: CVSkills;
  onSkillsChange: (skills: CVSkills) => void;
};

type ParsedSkills = {
  skills: string[];
  error?: string;
};

function parseSkillInput(
  input: string,
  category: CVSkillCategory
): ParsedSkills {
  const value = input.trim();

  if (!value) {
    return { skills: [] };
  }

  // Explicit separators make custom multi-word skill names unambiguous.
  if (/[,;\n]/.test(value)) {
    return {
      skills: value
        .split(/[,;\n]+/)
        .map((skill) => skill.trim())
        .filter(Boolean),
    };
  }

  const options = [...skillOptions[category]].sort(
    (a, b) => b.length - a.length
  );

  let remaining = value;
  const parsed: string[] = [];

  // Match known skill names from left to right, preferring longer names.
  while (remaining.length > 0) {
    const matchedSkill = options.find((skill) => {
      const candidate = remaining.slice(0, skill.length);

      return (
        candidate.toLowerCase() === skill.toLowerCase() &&
        (remaining.length === skill.length ||
          /\s/.test(remaining[skill.length]))
      );
    });

    if (!matchedSkill) {
      // Allow a single custom skill, including a multi-word name.
      if (parsed.length === 0) {
        // Avoid accepting an entire input as a custom skill when it contains
        // a known skill alongside an unrecognized entry.
        const containsKnownSkill = options.some((skill) =>
          new RegExp(
            `(^|\\s)${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=\\s|$)`,
            "i"
          ).test(value)
        );

        if (!containsKnownSkill) {
          return { skills: [value] };
        }
      }

      return {
        skills: [],
        error:
          "Some entries could not be recognized. Separate multiple skills with commas.",
      };
    }

    parsed.push(matchedSkill);
    remaining = remaining.slice(matchedSkill.length).trimStart();
  }

  return { skills: parsed };
}

export default function SkillsSection({
  skills,
  onSkillsChange,
}: SkillsSectionProps) {
  // Keep separate input values for each category so typing in one field
  // does not overwrite another category's unfinished input.
  const [skillInputs, setSkillInputs] = useState<
    Record<CVSkillCategory, string>
  >({
    "Programming Languages": "",
    "Frameworks & Libraries": "",
    "Databases & Data": "",
    "Tools & Platforms": "",
    "Core Concepts": "",
  });

  // Store validation errors by category so each field can show its own error.
  const [skillErrors, setSkillErrors] = useState<
    Partial<Record<CVSkillCategory, string>>
  >({});

  function addSkill(category: CVSkillCategory) {
    const input = skillInputs[category];
    if (!input.trim()) return;

    const result = parseSkillInput(input, category);

    if (result.error) {
      setSkillErrors((current) => ({
        ...current,
        [category]: result.error,
      }));
      return;
    }

    const existingSkills = skills[category];

    // Ignore duplicates, including duplicates within the same input.
    const uniqueNewSkills = result.skills.filter(
      (skill, index, allSkills) =>
        allSkills.findIndex(
          (item) => item.toLowerCase() === skill.toLowerCase()
        ) === index &&
        !existingSkills.some(
          (existing) => existing.toLowerCase() === skill.toLowerCase()
        )
    );

    // Update only the selected category while preserving all other skills.
    if (uniqueNewSkills.length > 0) {
      onSkillsChange({
        ...skills,
        [category]: [...existingSkills, ...uniqueNewSkills],
      });
    }

    // Clear the input and its error after successfully processing the entry.
    setSkillInputs((current) => ({
      ...current,
      [category]: "",
    }));

    setSkillErrors((current) => ({
      ...current,
      [category]: "",
    }));
  }

  function removeSkill(category: CVSkillCategory, skillToRemove: string) {
    // Remove only the selected skill without modifying other categories.
    onSkillsChange({
      ...skills,
      [category]: skills[category].filter(
        (skill) => skill !== skillToRemove
      ),
    });
  }

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
    category: CVSkillCategory
  ) {
    if (event.key === "Enter") {
      event.preventDefault();
      addSkill(category);
    }
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Skills</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add your technical and professional skills under suitable categories.
        </p>
      </div>

      <div className="mt-5 space-y-5">
        {skillCategories.map((category) => (
          <div key={category}>
            <label
              htmlFor={`skills-${category}`}
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              {category}
            </label>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id={`skills-${category}`}
                type="text"
                value={skillInputs[category]}
                onChange={(event) => {
                  setSkillInputs((current) => ({
                    ...current,
                    [category]: event.target.value,
                  }));

                  // Remove the previous error as the user edits the input.
                  setSkillErrors((current) => ({
                    ...current,
                    [category]: "",
                  }));
                }}
                onKeyDown={(event) => handleKeyDown(event, category)}
                placeholder={skillPlaceholders[category]}
                aria-invalid={Boolean(skillErrors[category])}
                className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="button"
                onClick={() => addSkill(category)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Add skill
              </button>
            </div>

            {skillErrors[category] && (
              <p className="mt-2 text-sm text-red-600" role="alert">
                {skillErrors[category]}
              </p>
            )}

            {skills[category].length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {skills[category].map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-sm text-blue-800"
                  >
                    {skill}

                    <button
                      type="button"
                      onClick={() => removeSkill(category, skill)}
                      aria-label={`Remove ${skill} from ${category}`}
                      className="font-medium text-blue-500 transition hover:text-red-600"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
