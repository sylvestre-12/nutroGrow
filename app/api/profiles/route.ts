import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/* =========================
   GET PROFILES (SEARCH)
========================= */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    const profiles = await prisma.profile.findMany({
      where: email
        ? {
            user: {
              email: {
                contains: email,
                mode: "insensitive",
              },
            },
          }
        : undefined,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return NextResponse.json(profiles);
  } catch (error) {
    console.error("PROFILE GET ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch profiles" },
      { status: 500 }
    );
  }
}

/* =========================
   UPDATE PROFILE
   (match by email ONLY)
========================= */
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, bio, city, country } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Upsert profile
    const profile = await prisma.profile.upsert({
      where: { userId: user.id },
      update: {
        bio: bio ?? null,
        city: city ?? null,
        country: country ?? null,
      },
      create: {
        userId: user.id,
        bio: bio ?? null,
        city: city ?? null,
        country: country ?? null,
      },
    });

    return NextResponse.json(profile);
  } catch (error) {
    console.error("PROFILE UPDATE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}

/* =========================
   DELETE PROFILE
   (match by email ONLY)
========================= */
export async function DELETE(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 }
      );
    }

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Delete profile
    await prisma.profile.delete({
      where: { userId: user.id },
    });

    return NextResponse.json({ message: "Profile deleted successfully" });
  } catch (error) {
    console.error("PROFILE DELETE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to delete profile" },
      { status: 500 }
    );
  }
}
