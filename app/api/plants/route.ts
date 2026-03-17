import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ================= GET ALL PLANTS =================

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ADMIN → See all plants
    if (user.role === "admin") {
      const plants = await prisma.plant.findMany({
        include: {
          garden: {
            include: { user: true },
          },
          recommendations: true,
        },
        orderBy: { id: "desc" },
      });

      return NextResponse.json(plants);
    }

    // MEMBER → Only their plants
    const plants = await prisma.plant.findMany({
      where: {
        garden: { userId: user.id },
      },
      include: {
        garden: {
          include: { user: true },
        },
        recommendations: true,
      },
      orderBy: { id: "desc" },
    });

    return NextResponse.json(plants);
  } catch (error) {
    console.error("GET PLANTS ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch plants" },
      { status: 500 }
    );
  }
}

// ================= CREATE PLANT =================

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, type, soilHealth, growthStage, gardenId } =
      await req.json();

    if (!name) {
      return NextResponse.json(
        { error: "Plant name is required" },
        { status: 400 }
      );
    }

    const garden = gardenId
      ? await prisma.garden.findUnique({
          where: { id: parseInt(gardenId) },
        })
      : await prisma.garden.findFirst({
          where: { userId: user.id },
        });

    if (!garden) {
      return NextResponse.json(
        { error: "No garden found" },
        { status: 400 }
      );
    }

    const plant = await prisma.plant.create({
      data: {
        name,
        type,
        soilHealth,
        growthStage,
        gardenId: garden.id,
      },
      include: {
        garden: { include: { user: true } },
        recommendations: true,
      },
    });

    return NextResponse.json(plant);
  } catch (error) {
    console.error("CREATE PLANT ERROR:", error);
    return NextResponse.json(
      { error: "Failed to create plant" },
      { status: 500 }
    );
  }
}
