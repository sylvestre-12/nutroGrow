// app/api/admin/stats/route.ts

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    // ✅ Get logged-in user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // ✅ Allow only admin
    if (user.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // ✅ Fetch all statistics in parallel (faster)
    const [
      usersCount,
      profilesCount,
      gardensCount,
      plantsCount,
      yieldPredictionsCount,
      feedbackCount,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.profile.count(),
      prisma.garden.count(),
      prisma.plant.count(),
      prisma.yieldPrediction.count(),
      prisma.feedback.count(),
    ]);

    // ✅ Return dashboard stats
    return NextResponse.json({
      usersCount,
      profilesCount,
      gardensCount,
      plantsCount,
      yieldPredictionsCount,
      feedbackCount,
    });
  } catch (error) {
    console.error("Admin stats error:", error);

    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}