import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import { readJsonBody } from "@/lib/read-json-body";
import { cvVersionCreateSchema } from "@/lib/validations/cv";
import CVVersionModel from "@/models/cv-version.model";

// GET: Retrieve only the authenticated user's saved CV versions.
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    // Scope the query to the authenticated user to prevent access to other users' CV versions.
    const versions = await CVVersionModel.find({
      user: session.user.id,
    })
      .sort({ createdAt: -1 })
      .lean();

    // Convert MongoDB documents into plain API response objects with serializable IDs and dates.
    const serializedVersions = versions.map((version) => ({
      id: version._id.toString(),
      title: version.title,
      targetRole: version.targetRole,
      jobRequirements: version.jobRequirements,
      summary: version.summary,
      profile: version.profile,
      createdAt: version.createdAt.toISOString(),
    }));

    return NextResponse.json(
      {
        versions: serializedVersions,
      },
      {
        // Prevent private, user-specific CV data from being stored in shared caches.
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Failed to retrieve CV versions:", error);

    return NextResponse.json(
      { message: "Failed to retrieve saved CV versions." },
      { status: 500 }
    );
  }
}

// POST: Save a new CV version as an independent snapshot.
export async function POST(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    // Read and parse the request body while enforcing the size limit.
    const bodyResult = await readJsonBody(request, 128 * 1024);

    if (!bodyResult.success) {
      return NextResponse.json(
        { message: bodyResult.message },
        { status: bodyResult.status }
      );
    }

    // Validate untrusted request data before using it to create a database record.
    const validation = cvVersionCreateSchema.safeParse(bodyResult.data);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "Invalid CV version data.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    await connectDB();

    const { profile, generationInput, summary } = validation.data;

    // Generate a readable title without requiring another form field.
    const title = `${generationInput.targetRole} CV`.slice(0, 150);

    // Store the profile and generated content together so future profile edits
    // do not change an already saved CV version.
    const version = await CVVersionModel.create({
      user: session.user.id,
      title,
      targetRole: generationInput.targetRole,
      jobRequirements: generationInput.jobRequirements,
      summary,
      profile,
    });

    return NextResponse.json(
      {
        message: "CV version saved successfully.",
        version: {
          id: version._id.toString(),
          title: version.title,
          targetRole: version.targetRole,
          jobRequirements: version.jobRequirements,
          summary: version.summary,
          profile: version.profile,
          createdAt: version.createdAt.toISOString(),
        },
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Failed to save CV version:", error);

    return NextResponse.json(
      { message: "Failed to save CV version." },
      { status: 500 }
    );
  }
}