// app/api/admin/feedback/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ===================== GET ALL FEEDBACKS =====================
export async function GET(req: NextRequest) {
  try {
    // Fetch all feedbacks with user and profile info
    const feedbacks = await prisma.feedback.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            profile: {
              select: { avatarUrl: true },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(feedbacks);
  } catch (error) {
    console.error("GET feedbacks error:", error);
    return NextResponse.json(
      { error: "Failed to fetch feedbacks" },
      { status: 500 }
    );
  }
}

// ===================== DELETE FEEDBACK =====================
export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    await prisma.feedback.delete({ where: { id: Number(id) } });
    return NextResponse.json({ message: "Feedback deleted successfully" });
  } catch (error) {
    console.error("DELETE feedback error:", error);
    return NextResponse.json({ error: "Failed to delete feedback" }, { status: 500 });
  }
}

// ===================== UPDATE FEEDBACK =====================
export async function PUT(req: NextRequest) {
  try {
    const { id, message, rating } = await req.json();
    const updated = await prisma.feedback.update({
      where: { id: Number(id) },
      data: {
        message,
        rating: rating !== null ? Number(rating) : null,
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT feedback error:", error);
    return NextResponse.json({ error: "Failed to update feedback" }, { status: 500 });
  }
}

// ===================== CREATE FEEDBACK =====================
export async function POST(req: NextRequest) {
  try {
    const { message, rating, userId } = await req.json();
    const feedback = await prisma.feedback.create({
      data: {
        message,
        rating: rating !== null ? Number(rating) : null,
        userId: Number(userId),
      },
    });
    return NextResponse.json(feedback);
  } catch (error) {
    console.error("POST feedback error:", error);
    return NextResponse.json({ error: "Failed to create feedback" }, { status: 500 });
  }
}