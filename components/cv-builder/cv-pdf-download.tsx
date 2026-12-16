"use client";

import { PDFDownloadLink } from "@react-pdf/renderer";
import { Download } from "lucide-react";

import type { CVProfile } from "@/types/cv";
import CVPDFDocument from "@/components/cv-builder/cv-pdf-document";

type CVPDFDownloadProps = {
  profile: CVProfile;
  summary: string;
  targetRole: string;
};

export default function CVPDFDownload({
  profile,
  summary,
  targetRole,
}: CVPDFDownloadProps) {
  // Sanitize the candidate's name to create a filesystem-friendly PDF filename.
  const fileName = `${profile.personalDetails.fullName || "professional"}-cv`
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
    .replace(/\s+/g, "-")
    .toLowerCase();

  return (
    <PDFDownloadLink
      document={
        <CVPDFDocument
          profile={profile}
          summary={summary}
          targetRole={targetRole}
        />
      }
      fileName={`${fileName}.pdf`}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
    >
      {({ loading, error }) => (
        <>
          <Download className="h-4 w-4" />

          {loading
            ? "Preparing PDF..."
            : error
              ? "PDF generation failed"
              : "Download PDF"}
        </>
      )}
    </PDFDownloadLink>
  );
}