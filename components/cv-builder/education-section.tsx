"use client";

import { Plus, Trash2 } from "lucide-react";

import type { CVEducation } from "@/types/cv";

type EducationSectionProps = {
  education: CVEducation[];
  onEducationChange: (education: CVEducation[]) => void;
};

export default function EducationSection({
  education,
  onEducationChange,
}: EducationSectionProps) {
  function addEducation() {
    const newEducation: CVEducation = {
      // Generate a stable identifier for React list rendering and entry updates.
      id: crypto.randomUUID(),
      degree: "",
      field: "",
      institution: "",
      startYear: new Date().getFullYear(),
      isCurrent: false,
    };

    onEducationChange([...education, newEducation]);
  }

  // Update only the matching entry while preserving all other education records.
  function updateEducation(
    id: string,
    field: keyof CVEducation,
    value: string | number | boolean
  ) {
    onEducationChange(
      education.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  }

  function removeEducation(id: string) {
    onEducationChange(
      education.filter((item) => item.id !== id)
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Education
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Add your academic qualifications, degrees, or relevant education.
        </p>
      </div>

      <div className="space-y-5">
        {education.map((item, index) => (
          <div
            key={item.id}
            className="rounded-lg border border-gray-200 p-4 sm:p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800">
                Education {index + 1}
              </h3>

              <button
                type="button"
                onClick={() => removeEducation(item.id)}
                className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700"
                aria-label={`Remove education ${index + 1}`}
              >
                <Trash2 size={15} />
                Remove
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Degree / Qualification
                </label>
                <input
                  value={item.degree}
                  onChange={(event) =>
                    updateEducation(
                      item.id,
                      "degree",
                      event.target.value
                    )
                  }
                  placeholder="e.g. Bachelor of Science"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Field of study
                </label>
                <input
                  value={item.field}
                  onChange={(event) =>
                    updateEducation(
                      item.id,
                      "field",
                      event.target.value
                    )
                  }
                  placeholder="e.g. Computer Science"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Institution
                </label>
                <input
                  value={item.institution}
                  onChange={(event) =>
                    updateEducation(
                      item.id,
                      "institution",
                      event.target.value
                    )
                  }
                  placeholder="University or institution name"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Start year
                </label>
                <input
                  type="number"
                  min="1950"
                  max="2100"
                  value={item.startYear}
                  onChange={(event) =>
                    updateEducation(
                      item.id,
                      "startYear",
                      Number(event.target.value)
                    )
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  End year
                </label>
                <input
                  type="number"
                  min="1950"
                  max="2100"
                  value={item.endYear ?? ""}
                  disabled={item.isCurrent}
                  onChange={(event) => {
                    const value = event.target.value;

                    onEducationChange(
                      education.map((entry) =>
                        entry.id === item.id
                          ? {
                              ...entry,
                              endYear:
                                value === "" ? undefined : Number(value),
                            }
                          : entry
                      )
                    );
                  }}
                  placeholder="e.g. 2026"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                />
              </div>
            </div>

            <label className="mt-4 flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={item.isCurrent}
                onChange={(event) => {
                  const isCurrent = event.target.checked;

                  onEducationChange(
                    education.map((entry) =>
                      entry.id === item.id
                        ? {
                            ...entry,
                            isCurrent,
                            // A current qualification has no end year; restore
                            // the previous value only when the checkbox is unchecked.
                            endYear: isCurrent
                              ? undefined
                              : entry.endYear,
                          }
                        : entry
                    )
                  );
                }}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              I am currently studying here
            </label>
          </div>
        ))}

        <button
          type="button"
          onClick={addEducation}
          className="inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
        >
          <Plus size={16} />
          Add education
        </button>

        {education.length === 0 && (
          <p className="text-sm text-gray-500">
            No education added yet. Add your academic qualifications here.
          </p>
        )}
      </div>
    </section>
  );
}