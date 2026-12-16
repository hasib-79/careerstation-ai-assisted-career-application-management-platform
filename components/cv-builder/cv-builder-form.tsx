"use client";

import { useEffect, useRef, useState } from "react";
import { Save } from "lucide-react";

import { createEmptyCVProfile } from "@/lib/cv/default-profile";
import type { CVProfile, CVGenerationInput } from "@/types/cv";

import ExperienceSection from "@/components/cv-builder/experience-section";
import EducationSection from "@/components/cv-builder/education-section";
import ProjectsSection from "@/components/cv-builder/projects-section";
import SkillsSection from "@/components/cv-builder/skills-section";
import LanguagesSection from "@/components/cv-builder/languages-section";
import AdditionalSections from "@/components/cv-builder/additional-sections";
import CVGenerationSection from "@/components/cv-builder/cv-generation-section";

import CVPreview from "@/components/cv-builder/cv-preview";

import CVPDFDownload from "@/components/cv-builder/cv-pdf-download";

type ProfileResponse = {
  profile: CVProfile | null;
  message?: string;
};

type PersonalDetailsField =
  | "fullName"
  | "email"
  | "location"
  | "github"
  | "linkedin"
  | "portfolio";

const personalFields: {
  name: PersonalDetailsField;
  label: string;
  placeholder: string;
  type?: string;
}[] = [
    {
      name: "fullName",
      label: "Full name",
      placeholder: "Your full name",
    },
    {
      name: "email",
      label: "Email address",
      placeholder: "you@example.com",
      type: "email",
    },
    {
      name: "location",
      label: "Location",
      placeholder: "City, Country",
    },
    {
      name: "github",
      label: "GitHub",
      placeholder: "https://github.com/username",
    },
    {
      name: "linkedin",
      label: "LinkedIn",
      placeholder: "https://linkedin.com/in/username",
    },
    {
      name: "portfolio",
      label: "Portfolio",
      placeholder: "https://yourportfolio.com",
    },
  ];

export default function CVBuilderForm() {
  const [hasLoadError, setHasLoadError] = useState(false);

  // Keep reusable profile information separate from job-specific generation inputs.
  const [generationInput, setGenerationInput] =
    useState<CVGenerationInput>({
      targetRole: "",
      jobRequirements: "",
    });

  const [profile, setProfile] = useState<CVProfile>(
    createEmptyCVProfile
  );

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingVersion, setIsSavingVersion] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [generatedSummary, setGeneratedSummary] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Keep the latest source data accessible to asynchronous callbacks without
  // relying on the state values captured when a request originally started.
  const latestGenerationData = useRef({
    profile,
    generationInput,
  });

  latestGenerationData.current = {
    profile,
    generationInput,
  };

  // A generated summary is tied to its source profile and target role.
  // Clear it whenever either changes to prevent saving an outdated summary.
  useEffect(() => {
    setGeneratedSummary("");
  }, [profile, generationInput]);

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/cv-profile");

        const data = (await response.json()) as ProfileResponse;

        if (!response.ok) {
          throw new Error(data.message || "Unable to load CV profile.");
        }

        setProfile(data.profile ?? createEmptyCVProfile());
      } catch (error) {
        setHasLoadError(true);
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong while loading your profile."
        );
      } finally {
        setIsLoading(false);
      }
    }

    // Load the signed-in user's saved profile when the builder mounts.
    void loadProfile();
  }, []);

  async function handleGenerateSummary() {
    setIsGenerating(true);
    setError("");
    setSuccess("");
    setGeneratedSummary("");

    const requestData = {
      profile,
      generationInput,
    };

    // Preserve the exact inputs used for this request so its response can
    // be checked against the latest form data before updating the UI.
    const requestSnapshot = JSON.stringify(requestData);

    try {
      const response = await fetch("/api/cv-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: requestSnapshot,
      });

      const data = (await response.json()) as {
        summary?: string;
        message?: string;
      };

      if (!response.ok) {
        throw new Error(data.message || "Unable to generate your summary.");
      }

      if (!data.summary) {
        throw new Error("The AI service returned an invalid response.");
      }

      // Ignore a response if the user changed the source information meanwhile.
      if (
        JSON.stringify(latestGenerationData.current) !== requestSnapshot
      ) {
        return;
      }

      setGeneratedSummary(data.summary);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while generating your summary."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  function handlePersonalDetailsChange(
    field: PersonalDetailsField,
    value: string
  ) {
    setProfile((current) => ({
      ...current,
      personalDetails: {
        ...current.personalDetails,
        [field]: value,
      },
    }));

    setSuccess("");
  }

  async function handleSave() {
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/cv-profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(profile),
      });

      const data = (await response.json()) as ProfileResponse;

      if (!response.ok) {
        throw new Error(data.message || "Unable to save CV profile.");
      }

      // Use the server-returned profile if it differs from the submitted data.
      if (
        data.profile &&
        JSON.stringify(data.profile) !== JSON.stringify(profile)
      ) {
        setProfile(data.profile);
      }

      setSuccess("Your CV profile has been saved.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving your profile."
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSaveVersion() {
    // A saved version must contain enough job-specific information to identify
    // the target role and a reviewed summary tailored to that role.
    if (!generationInput.targetRole.trim()) {
      setError("Please enter a target job role.");
      return;
    }

    if (!generationInput.jobRequirements.trim()) {
      setError("Please enter the job requirements.");
      return;
    }

    if (!generatedSummary.trim()) {
      setError("Generate and review your professional summary before saving a CV version.");
      return;
    }

    setIsSavingVersion(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/cv-versions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profile,
          generationInput,
          summary: generatedSummary,
        }),
      });

      const data = (await response.json()) as {
        message?: string;
        version?: {
          id: string;
          title: string;
        };
      };

      if (!response.ok) {
        throw new Error(data.message || "Unable to save CV version.");
      }

      setSuccess(
        data.version?.title
          ? `"${data.version.title}" has been saved successfully.`
          : "Your CV version has been saved successfully."
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while saving your CV version."
      );
    } finally {
      setIsSavingVersion(false);
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">
          Loading your CV profile...
        </p>
      </div>
    );
  }

  if (hasLoadError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <p className="text-sm text-red-600">{error}</p>
        <p className="mt-2 text-sm text-gray-500">
          Refresh the page to try loading your profile again.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 print:space-y-0">
      <div className="space-y-6 print:hidden">
        <fieldset
          disabled={isSaving || isSavingVersion}
          className="space-y-6"
        >
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                Personal details
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Add the contact information that will appear on your CV.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {personalFields.map((field) => (
                <div key={field.name}>
                  <label
                    htmlFor={field.name}
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    {field.label}
                    {["fullName", "email"].includes(field.name) && (
                      <span className="ml-1 text-red-500">*</span>
                    )}
                  </label>

                  <input
                    id={field.name}
                    type={field.type ?? "text"}
                    value={profile.personalDetails[field.name]}
                    onChange={(event) =>
                      handlePersonalDetailsChange(
                        field.name,
                        event.target.value
                      )
                    }
                    placeholder={field.placeholder}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              ))}
            </div>
          </section>

          <ExperienceSection
            experience={profile.experience}
            noProfessionalExperience={profile.noProfessionalExperience}
            onExperienceChange={(experience) =>
              setProfile((current) => ({
                ...current,
                experience,
              }))
            }
            onNoExperienceChange={(checked) =>
              setProfile((current) => ({
                ...current,
                noProfessionalExperience: checked,
                experience: checked ? [] : current.experience,
              }))
            }
          />

          <EducationSection
            education={profile.education}
            onEducationChange={(education) =>
              setProfile((current) => ({
                ...current,
                education,
              }))
            }
          />

          <ProjectsSection
            projects={profile.projects}
            onProjectsChange={(projects) =>
              setProfile((current) => ({
                ...current,
                projects,
              }))
            }
          />

          <SkillsSection
            skills={profile.skills}
            onSkillsChange={(skills) =>
              setProfile((current) => ({
                ...current,
                skills,
              }))
            }
          />

          <LanguagesSection
            languages={profile.languages}
            onLanguagesChange={(languages) =>
              setProfile((current) => ({
                ...current,
                languages,
              }))
            }
          />

          <AdditionalSections
            sections={{
              certifications: profile.certifications,
              awards: profile.awards,
              activities: profile.activities,
              openSource: profile.openSource,
              volunteering: profile.volunteering,
            }}
            onSectionsChange={(sections) =>
              setProfile((current) => ({
                ...current,
                ...sections,
              }))
            }
          />

          <CVGenerationSection
            value={generationInput}
            onChange={setGenerationInput}
          />

          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Professional summary
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Generate a summary tailored to your target role. Review and edit
                it before using it in your CV.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGenerateSummary}
              disabled={
                isGenerating ||
                isSaving ||
                isSavingVersion ||
                !generationInput.targetRole.trim() ||
                !generationInput.jobRequirements.trim()
              }
              className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isGenerating ? "Generating summary..." : "Generate summary"}
            </button>

            {generatedSummary && (
              <div className="mt-5">
                <label
                  htmlFor="generated-summary"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Review and edit your summary
                </label>

                <textarea
                  id="generated-summary"
                  value={generatedSummary}
                  onChange={(event) => setGeneratedSummary(event.target.value)}
                  rows={5}
                  maxLength={1500}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  placeholder="Your professional summary will appear here..."
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {generatedSummary.length}/1500 characters
                </p>
              </div>
            )}
          </div>
        </fieldset>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div aria-live="polite">
            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            {success && (
              <p className="text-sm text-green-600">{success}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving || isSavingVersion}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />
              {isSaving ? "Saving..." : "Save profile"}
            </button>

            <button
              type="button"
              onClick={handleSaveVersion}
              disabled={
                isSaving ||
                isSavingVersion ||
                isGenerating ||
                !generationInput.targetRole.trim() ||
                !generationInput.jobRequirements.trim() ||
                !generatedSummary.trim()
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />
              {isSavingVersion ? "Saving version..." : "Save CV version"}
            </button>
          </div>
        </div>
      </div>

      {/* Keep the preview outside the form controls so it remains visible
          independently of the editing and saving interface. */}
      <div className="cv-print-area">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
            <h2 className="text-lg font-semibold text-gray-900">
              CV Preview
            </h2>

            <CVPDFDownload
              profile={profile}
              summary={generatedSummary}
              targetRole={generationInput.targetRole}
            />
          </div>

          <CVPreview
            profile={profile}
            summary={generatedSummary}
            targetRole={generationInput.targetRole}
          />
        </div>
      </div>
    </div>
  );
}