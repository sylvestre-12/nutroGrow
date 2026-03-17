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

// ================= UPDATE =================
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "member") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const recordId = Number(id);

    const record = await prisma.historicalRecord.findUnique({
      where: { id: recordId },
      include: { plant: { include: { garden: true } } },
    });

    if (!record || record.plant.garden.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { healthStatus } = await req.json();

    const updated = await prisma.historicalRecord.update({
      where: { id: recordId },
      data: {
        healthStatus,
        costSavings: calculateCost(healthStatus),
      },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Failed to update record" },
      { status: 500 }
    );
  }
}

// ================= DELETE =================
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "member") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const recordId = Number(id);

    const record = await prisma.historicalRecord.findUnique({
      where: { id: recordId },
      include: { plant: { include: { garden: true } } },
    });

    if (!record || record.plant.garden.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.historicalRecord.delete({
      where: { id: recordId },
    });

    return NextResponse.json({ message: "Deleted" });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete record" },
      { status: 500 }
    );
  }
}