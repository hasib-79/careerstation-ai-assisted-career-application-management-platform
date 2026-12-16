import SavedCVList from "@/components/cv-builder/saved-cv-list";

// Saved CVs require request-time authentication and database access.
export const instant = false;

import { connectDB } from "@/lib/db";
import { requireSession } from "@/lib/auth-guard";

import CVVersionModel from "@/models/cv-version.model";

import type { CVProfile, CVVersion } from "@/types/cv";

export default async function SavedCVsPage() {
  // Protect the page and use the authenticated user's ID to scope the database query.
  const session = await requireSession();

  await connectDB();

  // Retrieve only this user's saved CV versions, newest first.
  // lean() returns plain objects because this page only needs to read the records.
  const savedVersions = await CVVersionModel.find({
    user: session.user.id,
  })
    .sort({ createdAt: -1 })
    .lean();

  // Convert MongoDB-specific values into the serializable shape expected by the client component.
  const versions: CVVersion[] = savedVersions.map((version) => ({
    id: version._id.toString(),
    title: version.title,
    targetRole: version.targetRole,
    jobRequirements: version.jobRequirements,
    summary: version.summary,
    profile: version.profile as CVProfile,
    createdAt: version.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          Saved CVs
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          View, preview, and download your previously saved CV versions.
        </p>
      </div>

      <SavedCVList versions={versions} />
    </div>
  );
}