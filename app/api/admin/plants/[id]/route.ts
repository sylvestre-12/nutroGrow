import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ================= UPDATE PLANT =================
export async function PUT(
  req: Request,
  context: { params: { id: string } } | any
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Unwrap params safely
    const { id } = await context.params;
    const plantId = parseInt(id);
    if (isNaN(plantId)) {
      return NextResponse.json({ error: "Invalid plant ID" }, { status: 400 });
    }

    const { name, type, soilHealth, growthStage, gardenId } = await req.json();
    const gardenIdNum = Number(gardenId);
    if (isNaN(gardenIdNum)) {
      return NextResponse.json({ error: "Invalid garden ID" }, { status: 400 });
    }

    const updatedPlant = await prisma.plant.update({
      where: { id: plantId },
      data: { name, type, soilHealth, growthStage, gardenId: gardenIdNum },
      include: {
        garden: { include: { user: true } },
        recommendations: true,
      },
    });

    // Optionally remove old recommendations
    await prisma.recommendation.deleteMany({ where: { plantId } });

    return NextResponse.json(updatedPlant);
  } catch (error) {
    console.error("UPDATE PLANT ERROR:", error);
    return NextResponse.json({ error: "Failed to update plant" }, { status: 500 });
  }
}

// ================= DELETE PLANT =================
export async function DELETE(
  req: Request,
  context: { params: { id: string } } | any
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Unwrap params safely
    const { id } = await context.params;
    const plantId = parseInt(id);
    if (isNaN(plantId)) {
      return NextResponse.json({ error: "Invalid plant ID" }, { status: 400 });
    }

    // Delete all dependent records first to avoid foreign key errors
    await prisma.recommendation.deleteMany({ where: { plantId } });
    await prisma.yieldPrediction.deleteMany({ where: { plantId } });
    await prisma.feedback.deleteMany({ where: { plantId } });
    await prisma.historicalRecord.deleteMany({ where: { plantId } });

    // Now delete the plant
    await prisma.plant.delete({ where: { id: plantId } });

    return NextResponse.json({ message: "Plant deleted successfully" });
  } catch (error) {
    console.error("DELETE PLANT ERROR:", error);
    return NextResponse.json({ error: "Failed to delete plant" }, { status: 500 });
  }
}
