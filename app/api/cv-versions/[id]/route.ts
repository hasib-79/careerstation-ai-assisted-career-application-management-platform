import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth-guard";
import { connectDB } from "@/lib/db";
import CVVersionModel from "@/models/cv-version.model";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function DELETE(
  _request: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    // Next.js route parameters are asynchronous and must be awaited.
    const { id } = await params;

    // Reject malformed MongoDB document IDs before querying the database.
    if (!/^[a-f\d]{24}$/i.test(id)) {
      return NextResponse.json(
        { message: "Invalid CV version ID." },
        { status: 400 }
      );
    }

    await connectDB();

    // The ownership condition prevents deleting another user's version.
    const deletedVersion = await CVVersionModel.findOneAndDelete({
      _id: id,
      user: session.user.id,
    });

    if (!deletedVersion) {
      return NextResponse.json(
        { message: "CV version not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "CV version deleted successfully.",
      },
      {
        // Prevent deletion responses containing private user-specific data from being cached.
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("Failed to delete CV version:", error);

    return NextResponse.json(
      { message: "Failed to delete CV version." },
      { status: 500 }
    );
  }
}