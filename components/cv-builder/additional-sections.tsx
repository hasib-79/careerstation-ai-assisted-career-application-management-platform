"use client";

import type { CVAdditionalItem } from "@/types/cv";

type AdditionalSectionKey =
  | "certifications"
  | "awards"
  | "activities"
  | "openSource"
  | "volunteering";

type AdditionalSections = Record<
  AdditionalSectionKey,
  CVAdditionalItem[]
>;

type AdditionalSectionsProps = {
  sections: AdditionalSections;
  onSectionsChange: (sections: AdditionalSections) => void;
};

// Shared configuration allows the same form UI to render different
// optional CV sections without duplicating their implementation.
const sectionConfig: {
  key: AdditionalSectionKey;
  title: string;
  singularTitle: string;
  description: string;
}[] = [
    {
      key: "certifications",
      title: "Certifications",
      singularTitle: "Certification",
      description: "Professional certifications, courses, and credentials.",
    },
    {
      key: "awards",
      title: "Awards",
      singularTitle: "Award",
      description: "Academic, professional, or competition achievements.",
    },
    {
      key: "activities",
      title: "Activities",
      singularTitle: "Activity",
      description: "Extracurricular activities and relevant involvement.",
    },
    {
      key: "openSource",
      title: "Open Source",
      singularTitle: "Contribution",
      description: "Open-source contributions and community projects.",
    },
    {
      key: "volunteering",
      title: "Volunteering",
      singularTitle: "Volunteer Experience",
      description: "Volunteer work and community involvement.",
    },
  ];

export default function AdditionalSections({
  sections,
  onSectionsChange,
}: AdditionalSectionsProps) {
  function addItem(section: AdditionalSectionKey) {
    const newItem: CVAdditionalItem = {
      // Stable IDs keep dynamically added entries identifiable during updates and removal.
      id: crypto.randomUUID(),
      title: "",
      organization: "",
      date: "",
      description: "",
      url: "",
    };

    // Create a new sections object and append the entry without mutating existing state.
    onSectionsChange({
      ...sections,
      [section]: [...sections[section], newItem],
    });
  }

  function updateItem<K extends keyof CVAdditionalItem>(
    section: AdditionalSectionKey,
    id: string,
    field: K,
    value: CVAdditionalItem[K]
  ) {
    // Update only the matching entry while preserving all other sections and entries.
    onSectionsChange({
      ...sections,
      [section]: sections[section].map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  }

  function removeItem(section: AdditionalSectionKey, id: string) {
    // Filter out the selected entry without modifying the original array.
    onSectionsChange({
      ...sections,
      [section]: sections[section].filter((item) => item.id !== id),
    });
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">
          Additional Sections
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Highlight other achievements and experiences that strengthen your CV.
          All sections here are optional.
        </p>
      </div>

      <div className="mt-5 space-y-6">
        {sectionConfig.map((section) => {
          const items = sections[section.key];

          return (
            <div
              key={section.key}
              className="border-t border-gray-100 pt-5 first:border-t-0 first:pt-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-medium text-gray-900">
                    {section.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {section.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => addItem(section.key)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Add {section.title.toLowerCase().replace(/s$/, "")}
                </button>
              </div>

              {items.length === 0 ? (
                <p className="mt-3 text-sm text-gray-400">
                  No {section.title.toLowerCase()} added.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-gray-200 p-4 sm:p-5"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <h4 className="text-sm font-medium text-gray-800">
                          {section.singularTitle} {index + 1}
                        </h4>

                        <button
                          type="button"
                          onClick={() => removeItem(section.key, item.id)}
                          aria-label={`Remove ${section.singularTitle.toLowerCase()} ${index + 1}`}
                          className="text-sm font-medium text-red-600 transition hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor={`${section.key}-title-${item.id}`}
                            className="mb-1.5 block text-sm font-medium text-gray-700"
                          >
                            Title
                          </label>
                          <input
                            id={`${section.key}-title-${item.id}`}
                            type="text"
                            value={item.title}
                            onChange={(event) =>
                              updateItem(
                                section.key,
                                item.id,
                                "title",
                                event.target.value
                              )
                            }
                            placeholder="e.g. AWS Certified Developer"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`${section.key}-organization-${item.id}`}
                            className="mb-1.5 block text-sm font-medium text-gray-700"
                          >
                            Organization
                            <span className="ml-1 font-normal text-gray-400">
                              (Optional)
                            </span>
                          </label>
                          <input
                            id={`${section.key}-organization-${item.id}`}
                            type="text"
                            value={item.organization}
                            onChange={(event) =>
                              updateItem(
                                section.key,
                                item.id,
                                "organization",
                                event.target.value
                              )
                            }
                            placeholder="e.g. Amazon Web Services"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`${section.key}-date-${item.id}`}
                            className="mb-1.5 block text-sm font-medium text-gray-700"
                          >
                            Date
                            <span className="ml-1 font-normal text-gray-400">
                              (Optional)
                            </span>
                          </label>
                          <input
                            id={`${section.key}-date-${item.id}`}
                            type="text"
                            value={item.date}
                            onChange={(event) =>
                              updateItem(
                                section.key,
                                item.id,
                                "date",
                                event.target.value
                              )
                            }
                            placeholder="e.g. June 2025"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor={`${section.key}-url-${item.id}`}
                            className="mb-1.5 block text-sm font-medium text-gray-700"
                          >
                            Related URL
                            <span className="ml-1 font-normal text-gray-400">
                              (Optional)
                            </span>
                          </label>
                          <input
                            id={`${section.key}-url-${item.id}`}
                            type="url"
                            value={item.url}
                            onChange={(event) =>
                              updateItem(
                                section.key,
                                item.id,
                                "url",
                                event.target.value
                              )
                            }
                            placeholder="https://example.com"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`${section.key}-description-${item.id}`}
                            className="mb-1.5 block text-sm font-medium text-gray-700"
                          >
                            Description
                            <span className="ml-1 font-normal text-gray-400">
                              (Optional)
                            </span>
                          </label>
                          <textarea
                            id={`${section.key}-description-${item.id}`}
                            rows={3}
                            value={item.description}
                            onChange={(event) =>
                              updateItem(
                                section.key,
                                item.id,
                                "description",
                                event.target.value
                              )
                            }
                            placeholder="Add relevant details or describe your involvement."
                            className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}