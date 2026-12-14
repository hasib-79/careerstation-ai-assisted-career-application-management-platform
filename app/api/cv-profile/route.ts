
import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/auth-guard";
import CVProfileModel from "@/models/cv-profile.model";
import { cvProfileSchema } from "@/lib/validations/cv";

import { readJsonBody } from "@/lib/read-json-body";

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

    const profile = await CVProfileModel.findOne({
      user: session.user.id,
    });

    if (!profile) {
      return NextResponse.json(
        { profile: null },
        {
          headers: {
            "Cache-Control": "private, no-store",
          },
        }
      );
    }

    const {
      _id,
      user: _user,
      __v: _version,
      ...profileData
    } = profile.toObject();

    return NextResponse.json(
      {
        profile: {
          id: _id.toString(),
          ...profileData,
        },
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/cv-profile error:", error);

    return NextResponse.json(
      { message: "Unable to retrieve CV profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 401 }
      );
    }

    const bodyResult = await readJsonBody(request, 128 * 1024);

    if (!bodyResult.success) {
      return NextResponse.json(
        { message: bodyResult.message },
        { status: bodyResult.status }
      );
    }

    const validation = cvProfileSchema.safeParse(bodyResult.data);

    if (!validation.success) {
      return NextResponse.json(
        {
          message: "CV profile validation failed.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    await connectDB();

    // The authenticated user ID determines ownership, never the request body.
    const profile = await CVProfileModel.findOneAndUpdate(
      { user: session.user.id },
      { $set: validation.data },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    if (!profile) {
      return NextResponse.json(
        { message: "Unable to save CV profile." },
        { status: 500 }
      );
    }

    const {
      _id,
      user: _user,
      __v: _version,
      ...profileData
    } = profile.toObject();

    return NextResponse.json(
      {
        message: "CV profile saved successfully.",
        profile: {
          id: _id.toString(),
          ...profileData,
        },
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
        },
      }
    );
  } catch (error) {
    console.error("PATCH /api/cv-profile error:", error);

    return NextResponse.json(
      { message: "Unable to save CV profile." },
      { status: 500 }
    );
  }
}
