import type { ReactNode } from "react";

import {
    Document,
    Link,
    Page,
    StyleSheet,
    Text,
    View,
} from "@react-pdf/renderer";

import type {
    CVAdditionalItem,
    CVProfile,
    CVSkillCategory,
} from "@/types/cv";

type CVPDFDocumentProps = {
    profile: CVProfile;
    summary: string;
    targetRole: string;
};

const styles = StyleSheet.create({
    page: {
        paddingTop: 40,
        paddingBottom: 40,
        paddingHorizontal: 46,
        fontFamily: "Helvetica",
        fontSize: 9,
        lineHeight: 1.45,
        color: "#1f2937",
    },

    header: {
        flexDirection: "column",
        alignItems: "flex-start",
        marginBottom: 12,
    },

    nameContainer: {
        marginBottom: 3,
    },

    name: {
        fontSize: 21,
        lineHeight: 1.3,
        fontFamily: "Helvetica-Bold",
        color: "#111827",
    },

    roleContainer: {
        marginBottom: 7,
    },

    role: {
        fontSize: 13,
        lineHeight: 1.5,
        fontFamily: "Helvetica-Bold",
        color: "#374151",
        marginBottom: 1,
    },

    contact: {
        fontSize: 9,
        lineHeight: 1.7,
        color: "#4b5563",
    },

    contactRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
    },

    contactItem: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: 6,
    },

    contactSeparator: {
        marginLeft: 6,
        color: "#6b7280",
    },

    section: {
        marginTop: 13,
    },

    sectionTitle: {
        fontSize: 10,
        fontFamily: "Helvetica-Bold",
        color: "#111827",
        textTransform: "uppercase",
        borderBottomWidth: 0.7,
        borderBottomColor: "#9ca3af",
        paddingBottom: 3,
        marginBottom: 7,
    },

    paragraph: {
        marginBottom: 4,
    },

    entry: {
        marginBottom: 8,
    },

    entryHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 2,
    },

    entryTitle: {
        flex: 1,
        fontFamily: "Helvetica-Bold",
        color: "#111827",
    },

    entryDate: {
        fontSize: 8,
        color: "#6b7280",
        marginLeft: 8,
    },

    entrySubtitle: {
        color: "#4b5563",
        marginBottom: 3,
    },

    bullet: {
        marginLeft: 10,
        marginBottom: 2,
    },

    projectBullet: {
        marginLeft: 0,
        marginBottom: 2,
    },

    skillCategory: {
        marginBottom: 4,
    },

    skillLabel: {
        fontFamily: "Helvetica-Bold",
    },

    link: {
        color: "#374151",
        textDecoration: "none",
    },

    projectHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 2,
    },

    projectTitle: {
        flex: 1,
        fontFamily: "Helvetica-Bold",
        color: "#111827",
    },

    projectLiveLink: {
        fontSize: 8,
        color: "#374151",
        textDecoration: "none",
        marginLeft: 8,
    },

    projectLiveLabel: {
        fontFamily: "Helvetica-Bold",
    },

    additionalCategory: {
        marginBottom: 8,
        paddingBottom: 6,
        borderBottomWidth: 0.5,
        borderBottomColor: "#d1d5db",
    },

    additionalCategoryTitle: {
        fontSize: 9,
        fontFamily: "Helvetica-Bold",
        color: "#111827",
        marginBottom: 5,
    },

    additionalItem: {
        flexDirection: "column",
        marginBottom: 7,
    },

    additionalItemTitle: {
        fontSize: 9,
        fontFamily: "Helvetica-Bold",
        color: "#111827",
    },

    additionalMetadata: {
        fontSize: 8,
        color: "#6b7280",
        marginTop: 2,
    },

    additionalDescription: {
        fontSize: 9,
        color: "#374151",
        marginTop: 3,
    },

    additionalLink: {
        fontSize: 8,
        color: "#374151",
        textDecoration: "underline",
        marginTop: 3,
    },
});

const skillCategoryLabels: Record<CVSkillCategory, string> = {
    "Programming Languages": "Technology",
    "Frameworks & Libraries": "Framework",
    "Databases & Data": "Database & Data",
    "Tools & Platforms": "Tools & Platforms",
    "Core Concepts": "Core Concepts",
};

function formatMonthYear(value: string): string {
    if (!value) return "";

    const [year, month] = value.split("-");
    const date = new Date(Number(year), Number(month) - 1);

    return date.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
    });
}

function formatUrl(value: string): string {
    return value
        .replace(/^https?:\/\//i, "")
        .replace(/\/+$/, "");
}

// Ensures links remain valid even when users enter a domain without a protocol.
function toHref(value: string): string {
    if (/^(https?:\/\/|mailto:|tel:)/i.test(value)) {
        return value;
    }

    return `https://${value}`;
}

function Section({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>{title}</Text>
            {children}
        </View>
    );
}

function BulletList({
    items,
    indent = true,
}: {
    items: string[];
    indent?: boolean;
}) {
    // Ignore blank entries so empty form rows never appear as PDF bullets.
    const validItems = items.filter((item) => item.trim());

    if (!validItems.length) return null;

    return (
        <View>
            {validItems.map((item, index) => (
                <Text
                    key={`${index}-${item}`}
                    style={indent ? styles.bullet : styles.projectBullet}
                >
                    {"•  "}
                    {item}
                </Text>
            ))}
        </View>
    );
}

function AdditionalItems({
    items,
}: {
    items: CVAdditionalItem[];
}) {
    return (
        <>
            {items.map((item) => (
                // Keep each additional-information entry together when possible
                // instead of splitting its title and details across PDF pages.
                <View key={item.id} style={styles.additionalItem} wrap={false}>
                    <Text style={styles.additionalItemTitle}>
                        {item.title}
                    </Text>

                    {(item.organization || item.date) ? (
                        <Text style={styles.additionalMetadata}>
                            {item.organization}
                            {item.organization && item.date ? " · " : ""}
                            {item.date}
                        </Text>
                    ) : null}

                    {item.description ? (
                        <Text style={styles.additionalDescription}>
                            {item.description}
                        </Text>
                    ) : null}

                    {item.url ? (
                        <Link
                            src={toHref(item.url)}
                            style={styles.additionalLink}
                        >
                            {formatUrl(item.url)}
                        </Link>
                    ) : null}
                </View>
            ))}
        </>
    );
}

function AdditionalCategory({
    title,
    items,
}: {
    title: string;
    items: CVAdditionalItem[];
}) {
    if (items.length === 0) return null;

    return (
        <View style={styles.additionalCategory}>
            <Text style={styles.additionalCategoryTitle}>
                {title}
            </Text>

            <AdditionalItems items={items} />
        </View>
    );
}

export default function CVPDFDocument({
    profile,
    summary,
    targetRole,
}: CVPDFDocumentProps) {
    const { personalDetails } = profile;

    // Exclude completely empty experience rows while retaining partially
    // completed entries that contain meaningful information.
    const visibleExperience = profile.experience.filter(
        (item) =>
            item.company.trim() ||
            item.role.trim() ||
            item.startDate ||
            item.endDate ||
            item.activities.some((activity) => activity.trim())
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

    const visibleEducation = profile.education.filter(
        (item) =>
            item.degree.trim() ||
            item.field.trim() ||
            item.institution.trim() ||
            item.startYear
    );

    const visibleLanguages = profile.languages.filter(
        (language) => language.name.trim()
    );

    // Keep only skill categories that contain at least one non-empty skill.
    const visibleSkills = Object.entries(profile.skills).filter(
        ([, skills]) => skills.some((skill) => skill.trim())
    );

    // Build one contact list so empty fields are omitted and separators
    // can be placed consistently between the remaining items.
    const contactItems = [
        {
            key: "location",
            value: personalDetails.location,
        },
        {
            key: "email",
            value: personalDetails.email,
            href: personalDetails.email
                ? `mailto:${personalDetails.email}`
                : undefined,
        },
        {
            key: "github",
            value: personalDetails.github,
            href: personalDetails.github
                ? toHref(personalDetails.github)
                : undefined,
        },
        {
            key: "linkedin",
            value: personalDetails.linkedin,
            href: personalDetails.linkedin
                ? toHref(personalDetails.linkedin)
                : undefined,
        },
        {
            key: "portfolio",
            value: personalDetails.portfolio,
            href: personalDetails.portfolio
                ? toHref(personalDetails.portfolio)
                : undefined,
        },
    ].filter((item) => item.value);

    const hasExperience =
        !profile.noProfessionalExperience && visibleExperience.length > 0;

    const hasProjects = visibleProjects.length > 0;
    const hasSkills = visibleSkills.length > 0;

    // Group related optional entries under shared headings, then remove
    // empty entries and categories to avoid blank sections in the PDF.
    const additionalGroups = [
        { title: "Certifications", items: profile.certifications },
        { title: "Awards", items: profile.awards },
        { title: "Activities", items: profile.activities },
        { title: "Open Source", items: profile.openSource },
        { title: "Volunteering", items: profile.volunteering },
    ]
        .map((group) => ({
            ...group,
            items: group.items.filter(
                (item) =>
                    item.title.trim() ||
                    item.organization?.trim() ||
                    item.date?.trim() ||
                    item.description?.trim() ||
                    item.url?.trim()
            ),
        }))
        .filter((group) => group.items.length > 0);

    const hasAdditionalInformation =
        visibleLanguages.length > 0 || additionalGroups.length > 0;

    return (
        <Document
            title={`${personalDetails.fullName || "CV"} - ${targetRole}`}
            author={personalDetails.fullName}
            subject="Professional CV"
        >
            <Page size="A4" style={styles.page} wrap>
                {/* Candidate name, target role, and contact information */}
                <View style={styles.header}>
                    <View style={styles.nameContainer}>
                        <Text style={styles.name}>
                            {personalDetails.fullName}
                        </Text>
                    </View>

                    {targetRole ? (
                        <View style={styles.roleContainer}>
                            <Text style={styles.role}>
                                {targetRole}
                            </Text>
                        </View>
                    ) : null}

                    {contactItems.length > 0 ? (
                        <View style={styles.contactRow}>
                            {contactItems.map((item, index) => (
                                <View
                                    key={item.key}
                                    style={styles.contactItem}
                                >
                                    {item.href ? (
                                        <Link
                                            src={item.href}
                                            style={styles.link}
                                        >
                                            <Text style={styles.contact}>
                                                {item.value && item.key !== "email"
                                                    ? formatUrl(item.value)
                                                    : item.value}
                                            </Text>
                                        </Link>
                                    ) : (
                                        <Text style={styles.contact}>
                                            {item.value}
                                        </Text>
                                    )}

                                    {index < contactItems.length - 1 ? (
                                        <Text style={styles.contactSeparator}>
                                            |
                                        </Text>
                                    ) : null}
                                </View>
                            ))}
                        </View>
                    ) : null}
                </View>

                {/* Professional summary */}
                {summary.trim() ? (
                    <Section title="Professional Summary">
                        <Text style={styles.paragraph}>
                            {summary}
                        </Text>
                    </Section>
                ) : null}

                {/* Professional experience */}
                {hasExperience ? (
                    <Section title="Professional Experience">
                        {visibleExperience.map((item) => (
                            <View key={item.id} style={styles.entry}>
                                <View style={styles.entryHeader}>
                                    <Text style={styles.entryTitle}>
                                        {item.company} — {item.role}
                                    </Text>

                                    <Text style={styles.entryDate}>
                                        {formatMonthYear(item.startDate)} –{" "}
                                        {item.isCurrent
                                            ? "Present"
                                            : formatMonthYear(item.endDate)}
                                    </Text>
                                </View>

                                <BulletList items={item.activities} />
                            </View>
                        ))}
                    </Section>
                ) : null}

                {/* Projects */}
                {hasProjects ? (
                    <Section title="Projects">
                        {visibleProjects.map((project) => (
                            <View key={project.id} style={styles.entry}>
                                {/* Project title on the left and live link on the right */}
                                <View style={styles.projectHeader}>
                                    <Text style={styles.projectTitle}>
                                        {project.title}
                                    </Text>

                                    {project.liveUrl ? (
                                        <Link
                                            src={toHref(project.liveUrl)}
                                            style={styles.projectLiveLink}
                                        >
                                            <Text>
                                                <Text style={styles.projectLiveLabel}>
                                                    live:
                                                </Text>
                                                {" "}
                                                {formatUrl(project.liveUrl)}
                                            </Text>
                                        </Link>
                                    ) : null}
                                </View>

                                {/* Project subtitle */}
                                {project.subtitle ? (
                                    <Text style={styles.entrySubtitle}>
                                        {project.subtitle}
                                    </Text>
                                ) : null}

                                {/* Project description */}
                                {project.description ? (
                                    <Text style={styles.paragraph}>
                                        {project.description}
                                    </Text>
                                ) : null}

                                {/* Technologies */}
                                {project.technologies.length > 0 ? (
                                    <Text style={styles.paragraph}>
                                        <Text style={styles.skillLabel}>
                                            Technologies:{" "}
                                        </Text>
                                        {project.technologies.join(", ")}
                                    </Text>
                                ) : null}

                                {/* Implementation highlights */}
                                {project.contributions.some(
                                    (value) => value.trim()
                                ) ? (
                                    <BulletList items={project.contributions} indent={false} />
                                ) : null}
                            </View>
                        ))}
                    </Section>
                ) : null}

                {/* Skills */}
                {hasSkills ? (
                    <Section title="Skills">
                        {(
                            visibleSkills as [
                                CVSkillCategory,
                                string[],
                            ][]
                        ).map(([category, skills]) =>
                            skills.length > 0 ? (
                                <Text
                                    key={category}
                                    style={styles.skillCategory}
                                >
                                    <Text style={styles.skillLabel}>
                                        {skillCategoryLabels[category]}:{" "}
                                    </Text>
                                    {skills.join(", ")}
                                </Text>
                            ) : null
                        )}
                    </Section>
                ) : null}

                {/* Education */}
                {visibleEducation.length > 0 ? (
                    <Section title="Education">
                        {profile.education.map((item) => (
                            <View key={item.id} style={styles.entry}>
                                <View style={styles.entryHeader}>
                                    <Text style={styles.entryTitle}>
                                        {item.degree}
                                        {item.field
                                            ? ` — ${item.field}`
                                            : ""}
                                    </Text>

                                    <Text style={styles.entryDate}>
                                        {item.startYear} –{" "}
                                        {item.isCurrent
                                            ? "Present"
                                            : item.endYear ?? ""}
                                    </Text>
                                </View>

                                <Text style={styles.entrySubtitle}>
                                    {item.institution}
                                </Text>
                            </View>
                        ))}
                    </Section>
                ) : null}

                {/* Additional information */}
                {hasAdditionalInformation ? (
                    <Section title="Additional Information">
                        {profile.languages.length > 0 ? (
                            <View style={styles.additionalCategory}>
                                <Text style={styles.additionalCategoryTitle}>
                                    Languages
                                </Text>

                                {visibleLanguages.map((language) => (
                                    <Text
                                        key={language.id}
                                        style={styles.paragraph}
                                    >
                                        {language.name}
                                        {language.proficiency
                                            ? ` — ${language.proficiency}`
                                            : ""}
                                    </Text>
                                ))}
                            </View>
                        ) : null}

                        {additionalGroups.map((group) => (
                            <AdditionalCategory
                                key={group.title}
                                title={group.title}
                                items={group.items}
                            />
                        ))}
                    </Section>
                ) : null}
            </Page>
        </Document>
    );
}