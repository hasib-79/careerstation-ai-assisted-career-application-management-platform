"use client";

import type { CVGenerationInput } from "@/types/cv";

type CVGenerationSectionProps = {
  value: CVGenerationInput;
  onChange: (value: CVGenerationInput) => void;
};

export default function CVGenerationSection({
  value,
  onChange,
}: CVGenerationSectionProps) {
  // Update one generation field while preserving the other field's value.
  function updateField<K extends keyof CVGenerationInput>(
    field: K,
    newValue: CVGenerationInput[K]
  ) {
    onChange({
      ...value,
      [field]: newValue,
    });
  }

  return (
    <section className="rounded-xl border border-blue-200 bg-blue-50/40 p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Tailor Your CV
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Provide details about the job you're targeting. These details will
          help generate a relevant professional summary for your CV.
        </p>
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <label
            htmlFor="cv-target-role"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Target job role
          </label>

          <input
            id="cv-target-role"
            type="text"
            value={value.targetRole}
            onChange={(event) =>
              updateField("targetRole", event.target.value)
            }
            placeholder="e.g. Frontend Developer, Full-Stack Developer"
            maxLength={150}
            required
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="cv-job-requirements"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Job requirements and responsibilities
          </label>

          <textarea
            id="cv-job-requirements"
            rows={7}
            value={value.jobRequirements}
            onChange={(event) =>
              updateField("jobRequirements", event.target.value)
            }
            placeholder="Paste the job description, responsibilities, required skills, and qualifications here..."
            maxLength={10000}
            required
            className="w-full resize-y rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <div className="mt-1.5 flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              Include the most relevant responsibilities and required skills.
            </p>
            <span className="shrink-0 text-xs text-gray-400">
              {value.jobRequirements.length.toLocaleString()} / 10,000
            </span>
          </div>
        </div>

        <p className="rounded-lg border border-blue-100 bg-white p-3 text-xs leading-5 text-gray-600">
          Your job description will be used as reference material, not as a
          source of personal qualifications. The generated summary should
          reflect your actual profile and must not invent experience, skills,
          or achievements.
        </p>
      </div>
    </section>
  );
}