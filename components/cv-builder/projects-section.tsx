"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import type { CVProject } from "@/types/cv";

type ProjectsSectionProps = {
  projects: CVProject[];
  onProjectsChange: (projects: CVProject[]) => void;
};

type TechnologiesInputProps = {
  id: string;
  technologies: string[];
  onTechnologiesChange: (technologies: string[]) => void;
};

// Keep the raw text separate from the technologies array while the user types.
// This allows spaces and commas to remain visible until editing is finished.
function TechnologiesInput({
  id,
  technologies,
  onTechnologiesChange,
}: TechnologiesInputProps) {
  const [value, setValue] = useState(() => technologies.join(", "));

  useEffect(() => {
    // Synchronize the local input when the parent updates the technologies array.
    setValue(technologies.join(", "));
  }, [technologies]);

  function handleBlur() {
    // Convert comma-separated input into a trimmed array when the user leaves the field.
    const parsedTechnologies = value
      .split(",")
      .map((technology) => technology.trim())
      .filter(Boolean);

    onTechnologiesChange(parsedTechnologies);
  }

  return (
    <div>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onBlur={handleBlur}
        placeholder="e.g. Next.js, TypeScript, MongoDB"
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      <p className="mt-1 text-xs text-gray-500">
        Separate technologies with commas.
      </p>
    </div>
  );
}

export default function ProjectsSection({
  projects,
  onProjectsChange,
}: ProjectsSectionProps) {
  function addProject() {
    const newProject: CVProject = {
      // Give each project a stable identifier for rendering and individual updates.
      id: crypto.randomUUID(),
      title: "",
      subtitle: "",
      liveUrl: "",
      technologies: [],
      description: "",
      contributions: [],
    };

    onProjectsChange([...projects, newProject]);
  }

  // Preserve the field's specific TypeScript value type when updating a project.
  function updateProject<K extends keyof CVProject>(
    id: string,
    field: K,
    value: CVProject[K]
  ) {
    onProjectsChange(
      projects.map((project) =>
        project.id === id ? { ...project, [field]: value } : project
      )
    );
  }

  function removeProject(id: string) {
    onProjectsChange(projects.filter((project) => project.id !== id));
  }

  function addContribution(projectId: string) {
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;

    updateProject(projectId, "contributions", [
      ...project.contributions,
      "",
    ]);
  }

  function updateContribution(
    projectId: string,
    index: number,
    value: string
  ) {
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;

    // Update only the selected contribution while retaining the other bullets.
    const updatedContributions = project.contributions.map(
      (contribution, contributionIndex) =>
        contributionIndex === index ? value : contribution
    );

    updateProject(projectId, "contributions", updatedContributions);
  }

  function removeContribution(projectId: string, index: number) {
    const project = projects.find((item) => item.id === projectId);
    if (!project) return;

    updateProject(
      projectId,
      "contributions",
      project.contributions.filter(
        (_, contributionIndex) => contributionIndex !== index
      )
    );
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Projects</h2>
        <p className="mt-1 text-sm text-gray-500">
          Highlight projects that demonstrate your practical skills.
        </p>
      </div>

      {projects.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 px-4 py-6 text-center text-sm text-gray-500">
          No projects added yet. Add a project to showcase your work.
        </p>
      ) : (
        <div className="space-y-5">
          {projects.map((project, index) => (
            <div
              key={project.id}
              className="rounded-lg border border-gray-200 p-4 sm:p-5"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="font-medium text-gray-800">
                  Project {index + 1}
                </h3>

                <button
                  type="button"
                  onClick={() => removeProject(project.id)}
                  aria-label={`Remove project ${index + 1}`}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-red-600 transition hover:text-red-700"
                >
                  <Trash2 size={15} />
                  Remove
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`project-title-${project.id}`}
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Project title
                  </label>

                  <input
                    id={`project-title-${project.id}`}
                    type="text"
                    value={project.title}
                    onChange={(event) =>
                      updateProject(project.id, "title", event.target.value)
                    }
                    placeholder="e.g. Job Application Tracker"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`project-subtitle-${project.id}`}
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Subtitle
                    <span className="ml-1 font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <input
                    id={`project-subtitle-${project.id}`}
                    type="text"
                    value={project.subtitle}
                    onChange={(event) =>
                      updateProject(project.id, "subtitle", event.target.value)
                    }
                    placeholder="e.g. Full-stack SaaS application"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor={`project-url-${project.id}`}
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Live project URL
                    <span className="ml-1 font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <input
                    id={`project-url-${project.id}`}
                    type="url"
                    value={project.liveUrl}
                    onChange={(event) =>
                      updateProject(project.id, "liveUrl", event.target.value)
                    }
                    placeholder="https://example.com"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor={`project-technologies-${project.id}`}
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Technologies
                  </label>

                  <TechnologiesInput
                    key={project.id}
                    id={`project-technologies-${project.id}`}
                    technologies={project.technologies}
                    onTechnologiesChange={(technologies) =>
                      updateProject(project.id, "technologies", technologies)
                    }
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor={`project-description-${project.id}`}
                    className="mb-1.5 block text-sm font-medium text-gray-700"
                  >
                    Description
                    <span className="ml-1 font-normal text-gray-400">
                      (Optional)
                    </span>
                  </label>

                  <textarea
                    id={`project-description-${project.id}`}
                    rows={3}
                    value={project.description}
                    onChange={(event) =>
                      updateProject(
                        project.id,
                        "description",
                        event.target.value
                      )
                    }
                    placeholder="Briefly describe what the project does."
                    className="w-full resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="mt-5 border-t border-gray-100 pt-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-medium text-gray-800">
                      Implementation Highlights
                    </h4>
                    <p className="mt-1 text-xs text-gray-500">
                      Describe the work you personally implemented.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => addContribution(project.id)}
                    className="text-sm font-medium text-blue-600 transition hover:text-blue-700"
                  >
                    + Add bullet
                  </button>
                </div>

                {project.contributions.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {project.contributions.map((contribution, index) => (
                      <div
                        key={`${project.id}-contribution-${index}`}
                        className="flex items-start gap-2"
                      >
                        <span className="mt-2.5 text-gray-400">•</span>

                        <textarea
                        aria-label={`Project ${index + 1}, contribution ${index + 1}`}
                          rows={2}
                          value={contribution}
                          onChange={(event) =>
                            updateContribution(
                              project.id,
                              index,
                              event.target.value
                            )
                          }
                          placeholder="Describe a feature, responsibility, or what you implemented."
                          className="min-w-0 flex-1 resize-y rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            removeContribution(project.id, index)
                          }
                          aria-label={`Remove contribution ${index + 1}`}
                          className="rounded-md px-2 py-2 text-sm text-gray-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={addProject}
        className="mt-5 inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm font-medium text-gray-600 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600"
      >
        <Plus size={16} />
        Add project
      </button>
    </section>
  );
}