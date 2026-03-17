import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET /api/admin
export async function GET() {
  try {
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

    return NextResponse.json({
      usersCount,
      profilesCount,
      gardensCount,
      plantsCount,
      yieldPredictionsCount,
      feedbackCount,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
