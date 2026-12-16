"use client";

import { Plus, Trash2 } from "lucide-react";

import type { CVExperience } from "@/types/cv";

type ExperienceSectionProps = {
  experience: CVExperience[];
  noProfessionalExperience: boolean;
  onExperienceChange: (experience: CVExperience[]) => void;
  onNoExperienceChange: (checked: boolean) => void;
};

export default function ExperienceSection({
  experience,
  noProfessionalExperience,
  onExperienceChange,
  onNoExperienceChange,
}: ExperienceSectionProps) {
  function addExperience() {
    const newExperience: CVExperience = {
      // Generate a stable identifier for React list rendering and entry updates.
      id: crypto.randomUUID(),
      company: "",
      role: "",
      startDate: "",
      endDate: "",
      isCurrent: false,
      activities: [""],
    };

    onExperienceChange([...experience, newExperience]);
  }

  // Update only the matching experience entry without mutating the original array.
  function updateExperience(
    id: string,
    field: keyof CVExperience,
    value: string | boolean | string[]
  ) {
    onExperienceChange(
      experience.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  }

  function removeExperience(id: string) {
    onExperienceChange(
      experience.filter((item) => item.id !== id)
    );
  }

  function addActivity(id: string) {
    onExperienceChange(
      experience.map((item) =>
        item.id === id
          ? { ...item, activities: [...item.activities, ""] }
          : item
      )
    );
  }

  function updateActivity(
    id: string,
    activityIndex: number,
    value: string
  ) {
    onExperienceChange(
      experience.map((item) =>
        item.id === id
          ? {
            ...item,
            activities: item.activities.map((activity, index) =>
              index === activityIndex ? value : activity
            ),
          }
          : item
      )
    );
  }

  function removeActivity(id: string, activityIndex: number) {
    onExperienceChange(
      experience.map((item) =>
        item.id === id
          ? {
            ...item,
            activities: item.activities.filter(
              (_, index) => index !== activityIndex
            ),
          }
          : item
      )
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">
          Professional experience
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Add your work experience, internships, or relevant professional roles.
        </p>
      </div>

      <label className="mb-6 flex items-start gap-3 rounded-lg bg-gray-50 p-4">
        <input
          type="checkbox"
          checked={noProfessionalExperience}
          onChange={(event) =>
            onNoExperienceChange(event.target.checked)
          }
          className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <span>
          <span className="block text-sm font-medium text-gray-800">
            I don't have professional experience yet
          </span>
          <span className="mt-1 block text-xs text-gray-500">
            The experience section will be excluded from your CV.
          </span>
        </span>
      </label>

      {!noProfessionalExperience && (
        <div className="space-y-5">
          {experience.map((item, index) => (
            <div
              key={item.id}
              className="rounded-lg border border-gray-200 p-4 sm:p-5"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-800">
                  Experience {index + 1}
                </h3>

                <button
                  type="button"
                  onClick={() => removeExperience(item.id)}
                  className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700"
                  aria-label={`Remove experience ${index + 1}`}
                >
                  <Trash2 size={15} />
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Company
                  </label>
                  <input
                    value={item.company}
                    onChange={(event) =>
                      updateExperience(
                        item.id,
                        "company",
                        event.target.value
                      )
                    }
                    placeholder="XYZ Company, USA"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Job title
                  </label>
                  <input
                    value={item.role}
                    onChange={(event) =>
                      updateExperience(
                        item.id,
                        "role",
                        event.target.value
                      )
                    }
                    placeholder="e.g. Frontend Developer"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Start date
                  </label>
                  <input
                    type="month"
                    value={item.startDate}
                    onChange={(event) =>
                      updateExperience(
                        item.id,
                        "startDate",
                        event.target.value
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    End date
                  </label>
                  <input
                    type="month"
                    value={item.endDate}
                    disabled={item.isCurrent}
                    onChange={(event) =>
                      updateExperience(
                        item.id,
                        "endDate",
                        event.target.value
                      )
                    }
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

                    onExperienceChange(
                      experience.map((entry) =>
                        entry.id === item.id
                          ? {
                            ...entry,
                            isCurrent,
                            // An ongoing role has no end date, so clear any
                            // previously entered date when it becomes current.
                            endDate: isCurrent ? "" : entry.endDate,
                          }
                          : entry
                      )
                    );
                  }}
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                I currently work here
              </label>

              <div className="mt-6">
                <div className="mb-3 flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    Activities and achievements
                  </label>

                  <button
                    type="button"
                    onClick={() => addActivity(item.id)}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    + Add bullet
                  </button>
                </div>

                <div className="space-y-3">
                  {item.activities.map((activity, activityIndex) => (
                    <div
                      key={`${item.id}-activity-${activityIndex}`}
                      className="flex items-center gap-2"
                    >
                      <span className="text-gray-400">•</span>

                      <input
                        value={activity}
                        onChange={(event) =>
                          updateActivity(
                            item.id,
                            activityIndex,
                            event.target.value
                          )
                        }
                        placeholder="Describe your responsibility or achievement"
                        className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          removeActivity(item.id, activityIndex)
                        }
                        disabled={item.activities.length === 1}
                        className="rounded p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Remove activity ${activityIndex + 1}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addExperience}
            className="inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
          >
            <Plus size={16} />
            Add experience
          </button>

          {experience.length === 0 && (
            <p className="text-sm text-gray-500">
              No experience added yet. You can add an entry or select the
              option above if you have no professional experience.
            </p>
          )}
        </div>
      )}
    </section>
  );
}