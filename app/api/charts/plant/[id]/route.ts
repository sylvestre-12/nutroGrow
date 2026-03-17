import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const plantId = parseInt(params.id);

    const records = await prisma.historicalRecord.findMany({
      where: { plantId },
      orderBy: { createdAt: "asc" },
    });

    const costSavings = records.map((r) => ({
      date: r.createdAt.toISOString().split("T")[0],
      value: r.costSavings ?? 0,
    }));

    const healthStatus = records.map((r) => ({
      date: r.createdAt.toISOString().split("T")[0],
      value:
        r.healthStatus === "good"
          ? 3
          : r.healthStatus === "average"
          ? 2
          : 1,
    }));

    return NextResponse.json({
      costSavings,
      healthStatus,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to load chart data" },
      { status: 500 }
    );
  }
}