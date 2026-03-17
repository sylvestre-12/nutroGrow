import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ================= GET ALL PLANTS (ADMIN ONLY + search) =================
export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const url = new URL(req.url);
    const emailQuery = url.searchParams.get("email"); // optional search by email

    const plants = await prisma.plant.findMany({
      where: emailQuery
        ? {
            garden: {
              user: { email: { contains: emailQuery, mode: "insensitive" } },
            },
          }
        : {},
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
    console.error("ADMIN GET PLANTS ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch plants" },
      { status: 500 }
    );
  }
}

// ================= CREATE PLANT (ADMIN ONLY) =================
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { name, type, soilHealth, growthStage, gardenId } = await req.json();
    if (!name || !gardenId) {
      return NextResponse.json(
        { error: "Name and garden are required" },
        { status: 400 }
      );
    }

    const plant = await prisma.plant.create({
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

    return NextResponse.json(plant);
  } catch (error) {
    console.error("ADMIN CREATE PLANT ERROR:", error);
    return NextResponse.json(
      { error: "Failed to create plant" },
      { status: 500 }
    );
  }
}
