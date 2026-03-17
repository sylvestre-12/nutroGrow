import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// Helper to verify admin from JWT
async function verifyAdmin(req: NextRequest) {
  const cookieHeader = req.headers.get("cookie") || "";

  const cookies = Object.fromEntries(
    cookieHeader.split("; ").map((c) => {
      const [key, ...v] = c.split("=");
      return [key, decodeURIComponent(v.join("="))];
    })
  );

  const token = cookies["nutrigrow_token"];
  if (!token) return null;

  const payload: any = jwt.verify(token, JWT_SECRET);
  if (payload.role !== "admin") return null;

  return payload;
}

// ====================== GET SINGLE ======================
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;

    const yieldPrediction = await prisma.yieldPrediction.findUnique({
      where: { id: Number(id) },
      include: {
        plant: {
          include: {
            garden: {
              include: { user: true },
            },
          },
        },
      },
    });

    if (!yieldPrediction) {
      return NextResponse.json({ error: "Yield not found" }, { status: 404 });
    }

    return NextResponse.json(yieldPrediction);
  } catch (err) {
    console.error("GET /admin/yield/[id] error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

// ====================== UPDATE ======================
export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;
    const body = await req.json();
    const { expectedYield, expectedHarvest } = body;

    const updatedYield = await prisma.yieldPrediction.update({
      where: { id: Number(id) },
      data: {
        expectedYield: Number(expectedYield),
        expectedHarvest: new Date(expectedHarvest),
      },
      include: {
        plant: {
          include: {
            garden: { include: { user: true } },
          },
        },
      },
    });

    return NextResponse.json(updatedYield);
  } catch (err) {
    console.error("PUT /admin/yield/[id] error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

// ====================== DELETE ======================
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await verifyAdmin(req);
    if (!admin)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;

    await prisma.yieldPrediction.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      message: "Yield deleted successfully",
    });
  } catch (err) {
    console.error("DELETE /admin/yield/[id] error:", err);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
