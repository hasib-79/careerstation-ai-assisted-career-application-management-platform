"use client";

import { useState } from "react";
import {
    CalendarDays,
    ChevronDown,
    ChevronUp,
    FileText,
    Trash2,
} from "lucide-react";

import type { CVVersion } from "@/types/cv";

import CVPreview from "@/components/cv-builder/cv-preview";
import CVPDFDownload from "@/components/cv-builder/cv-pdf-download";

type SavedCVListProps = {
    versions: CVVersion[];
};

type ApiResponse = {
    message?: string;
};

function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

// Safely handle empty or non-JSON API responses.
async function readApiResponse(response: Response): Promise<ApiResponse> {
    try {
        return (await response.json()) as ApiResponse;
    } catch {
        return {};
    }
}

export default function SavedCVList({ versions }: SavedCVListProps) {
    // Keep the displayed list in local state so successful deletions update the UI immediately.
    const [savedVersions, setSavedVersions] = useState(versions);

    // Track which CV preview is expanded; null means all previews are collapsed.
    const [expandedVersionId, setExpandedVersionId] = useState<string | null>(
        null
    );

    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [deleteError, setDeleteError] = useState("");

    async function handleDelete(versionId: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this CV version? This action cannot be undone."
        );

        if (!confirmed) return;

        setDeletingId(versionId);
        setDeleteError("");

        try {
            const response = await fetch(`/api/cv-versions/${versionId}`, {
                method: "DELETE",
            });

            const data = await readApiResponse(response);

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete CV version.");
            }

            // Remove the version locally only after the server confirms deletion.
            setSavedVersions((current) =>
                current.filter((version) => version.id !== versionId)
            );

            // Also close the preview if the deleted version was currently expanded.
            if (expandedVersionId === versionId) {
                setExpandedVersionId(null);
            }
        } catch (error) {
            setDeleteError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong while deleting this CV version."
            );
        } finally {
            // Clear the loading state whether the request succeeds or fails.
            setDeletingId(null);
        }
    }

    if (savedVersions.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
                <FileText className="mx-auto h-10 w-10 text-gray-400" />

                <h2 className="mt-4 text-lg font-semibold text-gray-900">
                    No saved CV versions yet
                </h2>

                <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
                    Generate a professional summary in the CV Builder and save your CV
                    as a version. Your saved versions will appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-5">
            {deleteError && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {deleteError}
                </p>
            )}

            {savedVersions.map((version) => {
                const isExpanded = expandedVersionId === version.id;

                return (
                    <article
                        key={version.id}
                        className="overflow-hidden rounded-xl border border-gray-200 bg-white"
                    >
                        <div className="p-5 sm:p-6">
                            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                <div className="min-w-0">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        {version.title}
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-600">
                                        {version.profile.personalDetails.fullName}
                                    </p>

                                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
                                        <span className="inline-flex items-center gap-1.5">
                                            <FileText size={14} />
                                            {version.targetRole}
                                        </span>

                                        <span className="inline-flex items-center gap-1.5">
                                            <CalendarDays size={14} />
                                            Saved {formatDate(version.createdAt)}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex shrink-0 flex-wrap items-center gap-2">
                                    <CVPDFDownload
                                        profile={version.profile}
                                        summary={version.summary}
                                        targetRole={version.targetRole}
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpandedVersionId(isExpanded ? null : version.id)
                                        }
                                        aria-controls={`cv-preview-${version.id}`}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                                        aria-expanded={isExpanded}
                                    >
                                        {isExpanded ? (
                                            <>
                                                Hide preview <ChevronUp size={16} />
                                            </>
                                        ) : (
                                            <>
                                                Preview <ChevronDown size={16} />
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleDelete(version.id)}
                                        aria-label={`Delete CV version: ${version.title}`}
                                        disabled={deletingId !== null}
                                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Trash2 size={16} />
                                        {deletingId === version.id ? "Deleting..." : "Delete"}
                                    </button>
                                </div>
                            </div>

                            <p className="mt-4 line-clamp-3 text-sm leading-6 text-gray-600">
                                {version.summary}
                            </p>
                        </div>

                        {isExpanded && (
                            <div id={`cv-preview-${version.id}`} className="border-t border-gray-200 bg-gray-50 p-4 sm:p-6">
                                <CVPreview
                                    profile={version.profile}
                                    summary={version.summary}
                                    targetRole={version.targetRole}
                                />
                            </div>
                        )}
                    </article>
                );
            })}
        </div>
    );
}