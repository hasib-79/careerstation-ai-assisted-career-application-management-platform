import type { ReactNode } from "react";

import type {
  CVAdditionalItem,
  CVProfile,
  CVSkillCategory,
} from "@/types/cv";

type CVPreviewProps = {
  profile: CVProfile;
  summary: string;
  targetRole: string;
};

const skillCategoryLabels: Record<CVSkillCategory, string> = {
  "Programming Languages": "Technology",
  "Frameworks & Libraries": "Framework",
  "Databases & Data": "Database & Data",
  "Tools & Platforms": "Tools & Platforms",
  "Core Concepts": "Core Concepts",
};

// Derive the rendering order from the label configuration so both stay in sync.
const skillCategories = Object.keys(
  skillCategoryLabels
) as CVSkillCategory[];

function formatMonthYear(value: string) {
  if (!value) return "";

  const [year, month] = value.split("-");

  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  const monthName = monthNames[Number(month) - 1];

  return monthName ? `${monthName} ${year}` : year;
}

function formatUrl(value: string) {
  return value.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-4">
      <h2 className="border-b border-gray-500 pb-1 text-base font-bold uppercase leading-tight text-gray-950">
        {title}
      </h2>

      <div className="mt-2 space-y-3">
        {children}
      </div>
    </section>
  );
}

function AdditionalItemText({
  item,
}: {
  item: CVAdditionalItem;
}) {
  return (
    <article className="break-inside-avoid pb-2 last:pb-0">
      <h4 className="text-sm font-semibold text-gray-900">
        {item.title}
      </h4>

      {(item.organization || item.date) && (
        <p className="mt-0.5 text-xs text-gray-600">
          {item.organization}
          {item.organization && item.date && " · "}
          {item.date}
        </p>
      )}

      {item.description && (
        <p className="mt-1 text-sm leading-[1.35] text-gray-700">
          {item.description}
        </p>
      )}

      {item.url && (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block break-all text-xs text-gray-700 underline"
        >
          {formatUrl(item.url)}
        </a>
      )}
    </article>
  );
}

export default function CVPreview({
  profile,
  summary,
  targetRole,
}: CVPreviewProps) {
  const { personalDetails } = profile;

  // Collect optional sections under shared headings for consistent rendering.
  const additionalGroups = [
    { title: "Certifications", items: profile.certifications },
    { title: "Awards", items: profile.awards },
    { title: "Activities", items: profile.activities },
    { title: "Open Source", items: profile.openSource },
    { title: "Volunteering", items: profile.volunteering },
  ].filter((group) => group.items.length > 0);

  const visibleLanguages = profile.languages.filter(
    (language) => language.name.trim()
  );

  const hasAdditionalInformation =
    visibleLanguages.length > 0 || additionalGroups.length > 0;

  // Build the contact list dynamically so only populated fields appear
  // and separators can be positioned between the remaining items.
  const contactItems: {
    key: string;
    value: string;
    href?: string;
  }[] = [];

  if (personalDetails.location) {
    contactItems.push({
      key: "location",
      value: personalDetails.location,
    });
  }

  if (personalDetails.github) {
    contactItems.push({
      key: "github",
      value: personalDetails.github,
      href: personalDetails.github,
    });
  }

  if (personalDetails.linkedin) {
    contactItems.push({
      key: "linkedin",
      value: personalDetails.linkedin,
      href: personalDetails.linkedin,
    });
  }

  if (personalDetails.portfolio) {
    contactItems.push({
      key: "portfolio",
      value: personalDetails.portfolio,
      href: personalDetails.portfolio,
    });
  }

  if (personalDetails.email) {
    contactItems.push({
      key: "email",
      value: personalDetails.email,
      href: `mailto:${personalDetails.email}`,
    });
  }

  // Exclude completely empty form entries while retaining partially
  // completed entries that already contain meaningful information.
  const visibleExperience = profile.experience.filter(
    (item) =>
      item.company.trim() ||
      item.role.trim() ||
      item.startDate ||
      item.endDate ||
      item.activities.some((activity) => activity.trim())
  );

  const visibleEducation = profile.education.filter(
    (item) =>
      item.degree.trim() ||
      item.field.trim() ||
      item.institution.trim() ||
      item.startYear
  );

  const visibleProjects = profile.projects.filter(
    (item) =>
      item.title.trim() ||
      item.subtitle.trim() ||
      item.liveUrl.trim() ||
      item.description.trim() ||
      item.technologies.some((technology) => technology.trim()) ||
      item.contributions.some((contribution) => contribution.trim())
  );

  return (
    <div className="cv-preview-shell overflow-x-auto rounded-xl bg-gray-100 p-3 sm:p-6">
      <article
        className="cv-document mx-auto min-h-[297mm] w-full max-w-[210mm] bg-white px-6 py-8 text-gray-800 shadow-lg sm:px-[15mm] sm:py-[14mm]"
        aria-label="CV document preview"
      >
        {/* Candidate name, target role, and contact information */}
        <header className="border-b-2 border-gray-900 pb-3">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-950 sm:text-4xl">
            {personalDetails.fullName || "Your Name"}
          </h1>

          {targetRole && (
            <p className="mt-1 text-lg font-bold uppercase leading-tight text-gray-900 sm:text-xl">
              {targetRole}
            </p>
          )}

          {contactItems.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-700">
              {contactItems.map((item, index) => (
                <span
                  key={item.key}
                  className="inline-flex items-center gap-3"
                >
                  {item.href ? (
                    <a
                      href={item.href}
                      target={
                        item.key === "email" ? undefined : "_blank"
                      }
                      rel={
                        item.key === "email"
                          ? undefined
                          : "noopener noreferrer"
                      }
                      className="break-all"
                    >
                      {item.key === "email"
                        ? item.value
                        : formatUrl(item.value)}
                    </a>
                  ) : (
                    <span>{item.value}</span>
                  )}

                  {index < contactItems.length - 1 && (
                    <span aria-hidden="true" className="text-gray-500">
                      |
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Job-specific summary */}
        {summary.trim() && (
          <Section title="Summary">
            <p className="whitespace-pre-line text-sm leading-[1.4] text-gray-700">
              {summary}
            </p>
          </Section>
        )}

        {/* Professional experience */}
        {!profile.noProfessionalExperience &&
          visibleExperience.length > 0 && (
            <Section title="Professional Experience">
              {profile.experience.map((item) => (
                <article key={item.id} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="min-w-0 text-sm text-gray-900">
                      {item.company && (
                        <strong className="font-bold">
                          {item.company}
                        </strong>
                      )}
                      {item.company && item.role && ", "}
                      {item.role && (
                        <span className="italic text-gray-700">
                          {item.role}
                        </span>
                      )}
                    </p>

                    <span className="shrink-0 text-xs font-semibold text-gray-900">
                      {formatMonthYear(item.startDate)}
                      {" – "}
                      {item.isCurrent
                        ? "Present"
                        : formatMonthYear(item.endDate)}
                    </span>
                  </div>

                  {item.activities.some((activity) => activity.trim()) && (
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm leading-[1.35] text-gray-700">
                      {item.activities
                        .filter((activity) => activity.trim())
                        .map((activity, index) => (
                          <li key={`${item.id}-${index}`}>
                            {activity}
                          </li>
                        ))}
                    </ul>
                  )}
                </article>
              ))}
            </Section>
          )}

        {/* Projects */}
        {visibleProjects.length > 0 && (
          <Section title="Projects">
            {profile.projects.map((item) => (
              <article key={item.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="text-sm font-bold text-gray-900">
                    {item.title}
                  </h3>

                  {item.liveUrl && (
                    <a
                      href={item.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-xs text-gray-700"
                    >
                      <strong>live:</strong>{" "}
                      {formatUrl(item.liveUrl)}
                    </a>
                  )}
                </div>

                {item.subtitle && (
                  <p className="text-sm leading-[1.35] text-gray-700">
                    {item.subtitle}
                  </p>
                )}

                {item.description && (
                  <p className="mt-1 whitespace-pre-line text-sm leading-[1.35] text-gray-700">
                    {item.description}
                  </p>
                )}

                {item.technologies.length > 0 && (
                  <ul className="mt-1 list-disc pl-5 text-sm leading-[1.35] text-gray-700">
                    <li>
                      <strong className="text-gray-900">
                        Technologies:
                      </strong>{" "}
                      {item.technologies.join(", ")}
                    </li>
                  </ul>
                )}

                {item.contributions.some((value) => value.trim()) && (
                  <ul className="mt-0.5 list-disc space-y-0.5 pl-5 text-sm leading-[1.35] text-gray-700">
                    {item.contributions
                      .filter((value) => value.trim())
                      .map((contribution, index) => (
                        <li key={`${item.id}-contribution-${index}`}>
                          {contribution}
                        </li>
                      ))}
                  </ul>
                )}
              </article>
            ))}
          </Section>
        )}

        {/* Skills displayed using concise labels */}
        {skillCategories.some(
          (category) => profile.skills[category].length > 0
        ) && (
            <Section title="Skills">
              <ul className="list-disc space-y-1 pl-5 text-sm leading-[1.35] text-gray-700">
                {skillCategories.map((category) => {
                  const skills = profile.skills[category];

                  if (skills.length === 0) return null;

                  return (
                    <li key={category}>
                      <strong className="text-gray-900">
                        {skillCategoryLabels[category]}:
                      </strong>{" "}
                      {skills.join(", ")}
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}

        {/* Education */}
        {visibleEducation.length > 0 && (
          <Section title="Education">
            {profile.education.map((item) => (
              <article key={item.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="text-sm font-bold text-gray-900">
                    {item.degree}
                    {item.field && ` in ${item.field}`}
                  </h3>

                  <span className="shrink-0 text-sm font-semibold text-gray-900">
                    {item.startYear}
                    {" – "}
                    {item.isCurrent
                      ? "Present"
                      : item.endYear ?? ""}
                  </span>
                </div>

                <p className="mt-0.5 text-sm text-gray-700">
                  {item.institution}
                </p>
              </article>
            ))}
          </Section>
        )}

        {/* Additional information with individually grouped entries */}
        {hasAdditionalInformation && (
          <Section title="Additional Information">
            {profile.languages.length > 0 && (
              <div className="break-inside-avoid border-b border-gray-200 pb-2">
                <h3 className="mb-1 text-sm font-bold text-gray-900">
                  Languages
                </h3>

                <p className="text-sm leading-[1.4] text-gray-700">
                  {profile.languages
                    .map((language) =>
                      language.proficiency
                        ? `${language.name} (${language.proficiency})`
                        : language.name
                    )
                    .join(", ")}
                </p>
              </div>
            )}

            {additionalGroups.map((group, index) => (
              <div
                key={group.title}
                className={`pb-2 ${index < additionalGroups.length - 1
                  ? "border-b border-gray-200"
                  : ""
                  }`}
              >
                <h3 className="mb-2 text-sm font-bold text-gray-900">
                  {group.title}
                </h3>

                <div className="space-y-2">
                  {group.items.map((item) => (
                    <AdditionalItemText
                      key={item.id}
                      item={item}
                    />
                  ))}
                </div>
              </div>
            ))}
          </Section>
        )}
      </article>
    </div>
  );
}