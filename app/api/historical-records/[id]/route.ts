import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ================= UPDATE HISTORICAL RECORD =================
export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ NEXT 15 FIX — unwrap params
    const { id } = await context.params;
    const recordId = Number(id);

    if (isNaN(recordId)) {
      return NextResponse.json(
        { error: "Invalid record ID" },
        { status: 400 }
      );
    }

    const { healthStatus } = await req.json();

    if (!healthStatus) {
      return NextResponse.json(
        { error: "healthStatus required" },
        { status: 400 }
      );
    }

    // ✅ Calculate cost saving again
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

    const updated = await prisma.historicalRecord.update({
      where: { id: recordId },
      data: {
        healthStatus,
        costSavings,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH ERROR:", error);
    return NextResponse.json(
      { error: "Failed to update record" },
      { status: 500 }
    );
  }
}

// ================= DELETE HISTORICAL RECORD =================
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ NEXT 15 FIX — unwrap params
    const { id } = await context.params;
    const recordId = Number(id);

    if (isNaN(recordId)) {
      return NextResponse.json(
        { error: "Invalid record ID" },
        { status: 400 }
      );
    }

    await prisma.historicalRecord.delete({
      where: { id: recordId },
    });

    return NextResponse.json({
      message: "Deleted successfully",
    });
  } catch (error) {
    console.error("DELETE ERROR:", error);
    return NextResponse.json(
      { error: "Failed to delete record" },
      { status: 500 }
    );
  }
}