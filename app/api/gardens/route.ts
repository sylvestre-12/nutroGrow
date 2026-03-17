// /app/api/gardens/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ================= GET GARDENS =================
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Admin sees all gardens, members see only their own
    const gardens = await prisma.garden.findMany({
      where: user.role === "admin" ? {} : { userId: user.id },
      include: { user: true }, // include owner info
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(gardens);
  } catch (err) {
    console.error("GET gardens error:", err);
    return NextResponse.json({ error: "Failed to fetch gardens" }, { status: 500 });
  }
}

// ================= CREATE GARDEN =================
// ================= CREATE GARDEN =================
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Only approved members or admins can create
    if (!user.approved && user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { name, location, description, imageUrl } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const garden = await prisma.garden.create({
      data: {
        name,
        location,
        description,
        imageUrl, // ✅ FIXED (THIS WAS MISSING)
        userId: user.id,
      },
      include: {
        user: true, // return owner email to dashboard
      },
    });

    return NextResponse.json(garden);
  } catch (err) {
    console.error("POST garden error:", err);
    return NextResponse.json(
      { error: "Failed to create garden" },
      { status: 500 }
    );
  }
}

// ================= DELETE GARDEN =================
// Optional: Member can delete only their own gardens
export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!id) return NextResponse.json({ error: "Garden ID is required" }, { status: 400 });

    const garden = await prisma.garden.findUnique({ where: { id } });
    if (!garden) return NextResponse.json({ error: "Garden not found" }, { status: 404 });

    // Only admin or owner can delete
    if (user.role !== "admin" && garden.userId !== user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.garden.delete({ where: { id } });

    return NextResponse.json({ message: "Garden deleted successfully" });
  } catch (err) {
    console.error("DELETE garden error:", err);
    return NextResponse.json({ error: "Failed to delete garden" }, { status: 500 });
  }
}
