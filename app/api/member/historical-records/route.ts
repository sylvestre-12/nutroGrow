import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function calculateCost(status: string) {
  switch (status) {
    case "Good": return 12000;
    case "Needs Water": return 8400;
    case "Disease Risk": return 2400;
    case "Nutrient Deficiency": return 6000;
    case "Overwatered": return 3600;
    default: return 0;
  }
}

// ================= GET MEMBER RECORDS =================
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "member") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const plants = await prisma.plant.findMany({
      where: {
        garden: { userId: user.id },
      },
      include: {
        historyRecords: { orderBy: { createdAt: "desc" } },
      },
    });

    return NextResponse.json({ plants });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch records" },
      { status: 500 }
    );
  }
}

// ================= ADD RECORD =================
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "member") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { plantId, healthStatus } = await req.json();

    const plant = await prisma.plant.findUnique({
      where: { id: Number(plantId) },
      include: { garden: true },
    });

    if (!plant || plant.garden.userId !== user.id) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const record = await prisma.historicalRecord.create({
      data: {
        plantId: Number(plantId),
        healthStatus,
        costSavings: calculateCost(healthStatus),
      },
    });

    return NextResponse.json(record);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to add record" },
      { status: 500 }
    );
  }
}