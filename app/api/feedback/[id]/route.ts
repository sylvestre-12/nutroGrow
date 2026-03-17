import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ================= GET SINGLE FEEDBACK =================
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();

    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const feedback = await prisma.feedback.findUnique({
      where: { id: Number(params.id) },
      include: {
        garden: true,
        plant: true,
      },
    });

    if (!feedback)
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 });

    // Member can only see their own feedback
    if (user.role === "member" && feedback.userId !== user.id)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    return NextResponse.json(feedback);
  } catch (error) {
    console.error("GET feedback error:", error);
    return NextResponse.json(
      { error: "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}

// ================= UPDATE FEEDBACK =================
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();

    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { message, rating } = body;

    const feedback = await prisma.feedback.findUnique({
      where: { id: Number(params.id) },
    });

    if (!feedback)
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 });

    if (feedback.userId !== user.id)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const updated = await prisma.feedback.update({
      where: { id: Number(params.id) },
      data: {
        message,
        rating: rating ? Number(rating) : null,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT feedback error:", error);
    return NextResponse.json(
      { error: "Failed to update feedback" },
      { status: 500 }
    );
  }
}

// ================= DELETE FEEDBACK =================
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();

    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const feedback = await prisma.feedback.findUnique({
      where: { id: Number(params.id) },
    });

    if (!feedback)
      return NextResponse.json({ error: "Feedback not found" }, { status: 404 });

    if (feedback.userId !== user.id)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    await prisma.feedback.delete({
      where: { id: Number(params.id) },
    });

    return NextResponse.json({ message: "Feedback deleted successfully" });
  } catch (error) {
    console.error("DELETE feedback error:", error);
    return NextResponse.json(
      { error: "Failed to delete feedback" },
      { status: 500 }
    );
  }
}