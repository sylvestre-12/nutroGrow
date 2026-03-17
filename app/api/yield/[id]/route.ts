import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// ================= VERIFY USER =================
async function verifyUser(req: NextRequest) {
  const cookieHeader = req.headers.get("cookie") || "";

  const cookies = Object.fromEntries(
    cookieHeader.split("; ").map((c) => {
      const [key, ...v] = c.split("=");
      return [key, decodeURIComponent(v.join("="))];
    })
  );

  const token = cookies["nutrigrow_token"];
  if (!token) return null;

  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch {
    return null;
  }
}

// ================= GET SINGLE FEEDBACK =================
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyUser(req);
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;

    const feedback = await prisma.feedback.findUnique({
      where: { id: Number(id) },
      include: {
        garden: true,
        plant: true,
      },
    });

    if (!feedback)
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 });

    return NextResponse.json(feedback);
  } catch (error) {
    console.error("GET /feedback/[id] error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

// ================= UPDATE FEEDBACK =================
export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyUser(req);
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;
    const body = await req.json();
    const { message, rating } = body;

    const feedback = await prisma.feedback.findUnique({
      where: { id: Number(id) },
    });

    if (!feedback)
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 });

    // Member can update only their own feedback
    if (feedback.userId !== user.id)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const updated = await prisma.feedback.update({
      where: { id: Number(id) },
      data: {
        message,
        rating: rating ? Number(rating) : null,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /feedback/[id] error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

// ================= DELETE FEEDBACK =================
export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await verifyUser(req);
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;

    const feedback = await prisma.feedback.findUnique({
      where: { id: Number(id) },
    });

    if (!feedback)
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 });

    if (feedback.userId !== user.id)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await prisma.feedback.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Feedback deleted successfully" });
  } catch (error) {
    console.error("DELETE /feedback/[id] error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
