import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ================= UPDATE PLANT =================
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const plantId = Number(params.id);
    if (isNaN(plantId)) {
      return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
    }

    const plant = await prisma.plant.findUnique({
      where: { id: plantId },
      include: { garden: true },
    });

    if (!plant) {
      return NextResponse.json({ error: "Plant not found" }, { status: 404 });
    }

    // ✅ MEMBER can only edit their own plant
    if (user.role !== "admin" && plant.garden.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { name, type, soilHealth, growthStage, gardenId } =
      await req.json();

    const updatedPlant = await prisma.plant.update({
      where: { id: plantId },
      data: {
        name,
        type,
        soilHealth,
        growthStage,
        gardenId: Number(gardenId),
      },
      include: {
        garden: { include: { user: true } },
        recommendations: true,
      },
    });

    return NextResponse.json(updatedPlant);
  } catch (error) {
    console.error("UPDATE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to update plant" },
      { status: 500 }
    );
  }
}

// ================= DELETE PLANT =================
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const plantId = Number(params.id);

    const plant = await prisma.plant.findUnique({
      where: { id: plantId },
      include: { garden: true },
    });

    if (!plant) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (user.role !== "admin" && plant.garden.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.recommendation.deleteMany({ where: { plantId } });
    await prisma.plant.delete({ where: { id: plantId } });

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error("DELETE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to delete plant" },
      { status: 500 }
    );
  }
}
