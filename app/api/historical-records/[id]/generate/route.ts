import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { plantId, healthStatus, createdAt } = await req.json();

    if (!plantId || !healthStatus) {
      return NextResponse.json(
        { error: "plantId and healthStatus required" },
        { status: 400 }
      );
    }

    // ================= AI COST SAVING LOGIC =================
    let costSavings = 0;

    switch (healthStatus) {
      case "Good":
        costSavings = 12000;
        break;
      case "Needs Water":
        costSavings = 6000;
        break;
      case "Disease Risk":
        costSavings = 2400;
        break;
      case "Nutrient Deficiency":
        costSavings = 6000;
        break;
      case "Overwatered":
        costSavings = 3600;
        break;
      default:
        costSavings = 0;
    }

    // ================= SAVE TO DATABASE =================
    const record = await prisma.historicalRecord.create({
      data: {
        plantId: Number(plantId),
        healthStatus,
        costSavings,
        createdAt: createdAt ? new Date(createdAt) : new Date(),
      },
    });

    return NextResponse.json(record);
  } catch (error) {
    console.error("GENERATE HISTORICAL ERROR:", error);
    return NextResponse.json(
      { error: "Failed to generate historical record" },
      { status: 500 }
    );
  }
}