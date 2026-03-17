import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ===================== GET SINGLE =====================
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    // ✅ properly await params
    const { id } = await context.params;

    const garden = await prisma.garden.findUnique({
      where: { id: Number(id) },
      include: {
        user: true,
        plants: true,
        feedbacks: true,
      },
    });

    if (!garden)
      return NextResponse.json({ error: "Garden not found" }, { status: 404 });

    return NextResponse.json(garden);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch garden" }, { status: 500 });
  }
}

// ===================== UPDATE =====================
export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { id } = await context.params;
    const { name, location, description, imageUrl, userId } = await req.json(); // ✅ added userId support

    const updated = await prisma.garden.update({
      where: { id: Number(id) },
      data: {
        name,
        location,
        description,
        imageUrl, // ✅ update image
        ...(userId && { userId: Number(userId) }), // ✅ only update userId if provided
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to update garden" }, { status: 500 });
  }
}

// ===================== DELETE =====================
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { id } = await context.params;

    await prisma.garden.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Deleted successfully" });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete garden" }, { status: 500 });
  }
}