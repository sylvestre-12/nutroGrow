import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ===================== GET ALL =====================
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (user.role !== "admin")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const gardens = await prisma.garden.findMany({
      include: { user: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(gardens);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch gardens" }, { status: 500 });
  }
}

// ===================== CREATE =====================
export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { name, location, description, userId, imageUrl } = await req.json();

    const garden = await prisma.garden.create({
      data: {
        name,
        location,
        description,
        imageUrl, // ✅ save image URL from upload
        userId: Number(userId), // ✅ ensure correct owner
      },
    });

    return NextResponse.json(garden);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create garden" }, { status: 500 });
  }
}