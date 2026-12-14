
import CVBuilderForm from "@/components/cv-builder/cv-builder-form";

// CV Builder requires request-time authentication and database access.
export const instant = false;

export default function CVBuilderPage() {
  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <h1 className="text-2xl font-semibold text-gray-900">
          CV Builder
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Build and manage your professional CV profile.
        </p>
      </div>

      <CVBuilderForm />
    </div>
  );
}
