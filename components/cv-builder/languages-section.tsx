"use client";

import type {
  CVLanguage,
  CVLanguageProficiency,
} from "@/types/cv";

// Centralize proficiency options so every language entry uses the same levels.
const proficiencyLevels: CVLanguageProficiency[] = [
  "Native",
  "Fluent",
  "Professional",
  "Intermediate",
  "Basic",
];

type LanguagesSectionProps = {
  languages: CVLanguage[];
  onLanguagesChange: (languages: CVLanguage[]) => void;
};

export default function LanguagesSection({
  languages,
  onLanguagesChange,
}: LanguagesSectionProps) {
  function addLanguage() {
    const newLanguage: CVLanguage = {
      // Provide a stable identifier for rendering and updating individual entries.
      id: crypto.randomUUID(),
      name: "",
      proficiency: undefined,
    };

    onLanguagesChange([...languages, newLanguage]);
  }

  // Generic field typing ensures each field receives a value matching its own type.
  function updateLanguage<K extends keyof CVLanguage>(
    id: string,
    field: K,
    value: CVLanguage[K]
  ) {
    onLanguagesChange(
      languages.map((language) =>
        language.id === id ? { ...language, [field]: value } : language
      )
    );
  }

  function removeLanguage(id: string) {
    onLanguagesChange(
      languages.filter((language) => language.id !== id)
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Languages</h2>
        <p className="mt-1 text-sm text-gray-500">
          Add the languages you can communicate in and your proficiency levels.
        </p>
      </div>

      {languages.length === 0 ? (
        <p className="mt-5 rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
          No languages added yet. This section is optional.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {languages.map((language, index) => (
            <div
              key={language.id}
              className="rounded-lg border border-gray-200 p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium text-gray-800">
                  Language {index + 1}
                </h3>

                <button
                  type="button"
                  onClick={() => removeLanguage(language.id)}
                  aria-label={`Remove ${language.name || `language ${index + 1}`}`}
                  className="text-sm font-medium text-red-600 transition hover:text-red-700"
                >
                  Remove
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`language-name-${language.id}`}
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Language
                  </label>

                  <input
                    id={`language-name-${language.id}`}
                    type="text"
                    value={language.name}
                    onChange={(event) =>
                      updateLanguage(
                        language.id,
                        "name",
                        event.target.value
                      )
                    }
                    placeholder="e.g. English, Bengali, French"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`language-proficiency-${language.id}`}
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Proficiency
                    <span className="ml-1 font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <select
                    id={`language-proficiency-${language.id}`}
                    value={language.proficiency ?? ""}
                    onChange={(event) =>
                      updateLanguage(
                        language.id,
                        "proficiency",
                        event.target.value
                          ? (event.target.value as CVLanguageProficiency)
                          : undefined
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Select proficiency</option>

                    {proficiencyLevels.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={addLanguage}
        className="mt-5 inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
      >
        + Add language
      </button>
    </section>
  );
}