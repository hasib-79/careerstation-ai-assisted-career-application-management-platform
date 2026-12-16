import { NextRequest } from "next/server";

import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth-guard";
import { readJsonBody } from "@/lib/read-json-body";
import { applicationSchema } from "@/lib/validations/application";
import Application from "@/models/application.model";

// GET /api/applications
// Retrieve only the applications belonging to the signed-in user.
export async function GET() {
  try {
    const session = await getSession();

    if (!session) {
      return Response.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    await connectDB();

    // Scope the database query to the authenticated user to keep records private.
    const applications = await Application.find({
      user: session.user.id,
    }).sort({ createdAt: -1 });

    // Convert MongoDB documents into the shape expected by the frontend.
    // ObjectIds and Dates are serialized into JSON-friendly string values.
    const serializedApplications = applications.map((application) => ({
      id: application._id.toString(),
      company: application.company,
      role: application.role,
      applied: application.applied,
      applicationDate: application.applicationDate,
      contactType: application.contactType,
      contactName: application.contactName,
      contactDetails: application.contactDetails,
      status: application.status,
      jobUrl: application.jobUrl,
      followUpDate: application.followUpDate,
      notes: application.notes,
      createdAt: application.createdAt.toISOString(),
    }));

    return Response.json(
      {
        applications: serializedApplications,
      },
      {
        // Prevent private application data from being stored in shared caches.
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/applications error:", error);

    return Response.json(
      { message: "Unable to retrieve applications." },
      { status: 500 }
    );
  }
}

// POST /api/applications
// Validate and create an application for the signed-in user.
export async function POST(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session) {
      return Response.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    // Limit the incoming payload size before parsing and validating it.
    const bodyResult = await readJsonBody(request, 64 * 1024);

    if (!bodyResult.success) {
      return Response.json(
        { message: bodyResult.message },
        { status: bodyResult.status }
      );
    }

    // Validate submitted fields against the shared application schema.
    const validation = applicationSchema.safeParse(bodyResult.data);

    if (!validation.success) {
      return Response.json(
        {
          message: "Please check the submitted application details.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    await connectDB();

    const application = await Application.create({
      ...validation.data,

      // Always derive ownership from the authenticated session.
      // Never accept the owner ID from the request body.
      user: session.user.id,
    });

    return Response.json(
      {
        message: "Application created successfully.",
        application: {
          id: application._id.toString(),
          company: application.company,
          role: application.role,
          applied: application.applied,
          applicationDate: application.applicationDate,
          contactType: application.contactType,
          contactName: application.contactName,
          contactDetails: application.contactDetails,
          status: application.status,
          jobUrl: application.jobUrl,
          followUpDate: application.followUpDate,
          notes: application.notes,
          createdAt: application.createdAt.toISOString(),
        },
      },
      {
        status: 201,
        headers: {
          // Keep the newly created user's application data out of shared caches.
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("POST /api/applications error:", error);

    return Response.json(
      { message: "Unable to create the application." },
      { status: 500 }
    );
  }
}