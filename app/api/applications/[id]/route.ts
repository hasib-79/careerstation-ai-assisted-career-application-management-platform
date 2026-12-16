import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth-guard";
import {
  applicationSchema,
  applicationUpdateSchema,
} from "@/lib/validations/application";
import Application from "@/models/application.model";

import { readJsonBody } from "@/lib/read-json-body";

type RouteContext = {
  // Next.js provides dynamic route parameters asynchronously.
  params: Promise<{ id: string }>;
};

// Convert a MongoDB document into the shape expected by the frontend.
function serializeApplication(application: {
  _id: { toString(): string };
  company: string;
  role: string;
  applied: boolean;
  applicationDate?: string;
  contactType: string;
  contactName?: string;
  contactDetails?: string;
  status: string;
  jobUrl?: string;
  followUpDate?: string;
  notes?: string;
  createdAt: Date;
}) {
  return {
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
  };
}

// PATCH /api/applications/[id]
// Update an existing application belonging to the signed-in user.
export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return Response.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Reject malformed MongoDB ObjectIds before querying the database.
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return Response.json(
        { message: "Invalid application ID." },
        { status: 400 }
      );
    }

    // Limit the request body size before parsing and validating user input.
    const bodyResult = await readJsonBody(request, 64 * 1024);

    if (!bodyResult.success) {
      return Response.json(
        { message: bodyResult.message },
        { status: bodyResult.status }
      );
    }

    // Validate only the fields supplied for this partial update.
    const updateValidation = applicationUpdateSchema.safeParse(
      bodyResult.data
    );

    if (!updateValidation.success) {
      return Response.json(
        {
          message: "Please check the submitted application details.",
          errors: updateValidation.error.flatten(),
        },
        { status: 400 }
      );
    }

    // An empty PATCH request would otherwise save the record without changing it.
    if (Object.keys(updateValidation.data).length === 0) {
      return Response.json(
        { message: "No update fields were provided." },
        { status: 400 }
      );
    }

    await connectDB();

    // Find the record using both its ID and authenticated owner.
    const application = await Application.findOne({
      _id: id,
      user: session.user.id,
    });

    if (!application) {
      return Response.json(
        { message: "Application not found." },
        { status: 404 }
      );
    }

    // Validate the complete application after applying the requested changes.
    const currentData = {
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
    };

    // Merge existing values with the partial update so cross-field rules
    // are checked against the final application state, not isolated fields.
    const validation = applicationSchema.safeParse({
      ...currentData,
      ...updateValidation.data,
    });

    if (!validation.success) {
      return Response.json(
        {
          message: "The updated application details are invalid.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    application.set(validation.data);
    await application.save();

    return Response.json(
      {
        message: "Application updated successfully.",
        application: serializeApplication(application),
      },
      {
        // Application data is private and should not be stored in shared caches.
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("PATCH /api/applications/[id] error:", error);

    return Response.json(
      { message: "Unable to update the application." },
      { status: 500 }
    );
  }
}

// DELETE /api/applications/[id]
// Delete an existing application belonging to the signed-in user.
export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return Response.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Apply the same ObjectId validation before attempting deletion.
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return Response.json(
        { message: "Invalid application ID." },
        { status: 400 }
      );
    }

    await connectDB();

    // The owner condition prevents deleting another user's application.
    const application = await Application.findOneAndDelete({
      _id: id,
      user: session.user.id,
    });

    if (!application) {
      return Response.json(
        { message: "Application not found." },
        { status: 404 }
      );
    }

    return Response.json({
      message: "Application deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE /api/applications/[id] error:", error);

    return Response.json(
      { message: "Unable to delete the application." },
      { status: 500 }
    );
  }
}