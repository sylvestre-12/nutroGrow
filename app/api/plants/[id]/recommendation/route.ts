import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ================= GENERATE RECOMMENDATION =================
export async function POST(
  req: NextRequest,
  context: { params: { id: string } } | any
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // ✅ NEXT 15 FIX — unwrap params
    const { id } = await context.params;
    const plantId = Number(id);

    if (isNaN(plantId)) {
      return NextResponse.json(
        { error: "Invalid plant ID" },
        { status: 400 }
      );
    }

    // Find plant with garden owner
    const plant = await prisma.plant.findUnique({
      where: { id: plantId },
      include: {
        garden: true,
      },
    });

    if (!plant) {
      return NextResponse.json(
        { error: "Plant not found" },
        { status: 404 }
      );
    }

    // ✅ Admin OR owner allowed
    if (user.role !== "admin" && plant.garden.userId !== user.id) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // ================= AI LOGIC SIMULATION =================
    let advice = "";

    if (plant.soilHealth === "Poor") {
      advice =
        "Soil nutrient levels are low. Apply organic compost or manure to improve fertility.";
    } else if (plant.soilHealth === "Dry") {
      advice =
        "Soil moisture is insufficient. Increase watering frequency to avoid plant stress.";
    } else if (plant.growthStage === "Seedling") {
      advice =
        "Seedling stage detected. Ensure adequate sunlight and moderate watering.";
    } else if (plant.growthStage === "Vegetative") {
      advice =
        "Vegetative stage active. Apply nitrogen-rich organic fertilizer to boost leaf development.";
    } else if (plant.growthStage === "Flowering") {
      advice =
        "Flowering stage ongoing. Monitor for pests and slightly increase irrigation.";
    } else {
      advice =
        "Plant condition is stable. Continue regular monitoring and maintenance.";
    }

    // Delete old recommendations (optional)
    await prisma.recommendation.deleteMany({
      where: { plantId },
    });

    // Save new recommendation
    const recommendation = await prisma.recommendation.create({
      data: {
        plantId,
        advice,
      },
    });

    return NextResponse.json(recommendation);

  } catch (error) {
    console.error("GENERATE RECOMMENDATION ERROR:", error);
    return NextResponse.json(
      { error: "Failed to generate recommendation" },
      { status: 500 }
    );
  }
}
