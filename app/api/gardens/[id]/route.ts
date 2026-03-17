import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// Fix: params can be a Promise
type ParamsType = { id: string } | Promise<{ id: string }>;

async function resolveParams(params: ParamsType) {
  if ("then" in params) {
    return await params;
  }
  return params;
}

// =======================
// GET Garden by ID
// =======================
export async function GET(
  req: NextRequest,
  { params }: { params: ParamsType }
) {
  try {
    const resolved = await resolveParams(params);
    const gardenId = Number(resolved.id);
    if (isNaN(gardenId)) {
      return NextResponse.json({ error: "Invalid garden ID" }, { status: 400 });
    }

    const garden = await prisma.garden.findUnique({
      where: { id: gardenId },
      include: { user: true },
    });

    if (!garden) {
      return NextResponse.json({ error: "Garden not found" }, { status: 404 });
    }

    return NextResponse.json(garden);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch garden" }, { status: 500 });
  }
}

// =======================
// PUT Garden by ID
// =======================
export async function PUT(
  req: NextRequest,
  { params }: { params: ParamsType }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolved = await resolveParams(params);
    const gardenId = Number(resolved.id);
    if (isNaN(gardenId)) {
      return NextResponse.json({ error: "Invalid garden ID" }, { status: 400 });
    }

    const { name, location, description, imageUrl } = await req.json();

    // Optional: check ownership or admin
    const garden = await prisma.garden.findUnique({ where: { id: gardenId } });
    if (!garden) return NextResponse.json({ error: "Garden not found" }, { status: 404 });
    if (garden.userId !== user.id && user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updatedGarden = await prisma.garden.update({
      where: { id: gardenId },
      data: {
        name,
        location,
        description,
        imageUrl, // ✅ make sure imageUrl is saved
      },
      include: {
        user: true,
      },
    });

    return NextResponse.json(updatedGarden);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update garden" }, { status: 500 });
  }
}

// =======================
// DELETE Garden by ID
// =======================
export async function DELETE(
  req: NextRequest,
  { params }: { params: ParamsType }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolved = await resolveParams(params);
    const gardenId = Number(resolved.id);
    if (isNaN(gardenId)) {
      return NextResponse.json({ error: "Invalid garden ID" }, { status: 400 });
    }

    // Optional: check ownership or admin
    const garden = await prisma.garden.findUnique({ where: { id: gardenId } });
    if (!garden) return NextResponse.json({ error: "Garden not found" }, { status: 404 });
    if (garden.userId !== user.id && user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.garden.delete({ where: { id: gardenId } });

    return NextResponse.json({ message: "Garden deleted successfully" });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete garden" }, { status: 500 });
  }
}