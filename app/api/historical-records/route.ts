import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const { plantId, healthStatus } = await req.json();

    if (!plantId || !healthStatus) {
      return NextResponse.json(
        { error: "plantId and healthStatus required" },
        { status: 400 }
      );
    }

    let costSavings = 0;

    switch (healthStatus) {
      case "Good":
        costSavings = 12000;
        break;
      case "Needs Water":
        costSavings = 8400;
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
    }

    const record = await prisma.historicalRecord.create({
      data: {
        plantId: Number(plantId),
        healthStatus,
        costSavings,
      },
    });

    return NextResponse.json(record);
  } catch (error) {
    console.error("POST ERROR:", error);
    return NextResponse.json(
      { error: "Failed to add record" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const records = await prisma.historicalRecord.findMany({
      include: {
        plant: {
          include: {
            garden: { include: { user: true } },
          },
        },
      },
      orderBy: { createdAt: "asc" }, // old → new
    });

    return NextResponse.json(records);
  } catch (error) {
    console.error("GET ERROR:", error);
    return NextResponse.json(
      { error: "Failed to fetch historical records" },
      { status: 500 }
    );
  }
}