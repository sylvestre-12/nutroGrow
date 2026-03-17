import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// ===================== GET MY FEEDBACK =====================
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (user.role !== "member")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const feedbacks = await prisma.feedback.findMany({
      where: {
        userId: user.id,
      },
      include: {
        garden: true,
        plant: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(feedbacks);
  } catch (error) {
    console.error("Member GET feedback error:", error);
    return NextResponse.json(
      { error: "Failed to fetch feedback" },
      { status: 500 }
    );
  }
}

// ===================== CREATE FEEDBACK =====================
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();

    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (user.role !== "member")
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const { message, rating, gardenId, plantId } = body;

    if (!message)
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );

    const feedback = await prisma.feedback.create({
      data: {
        message,
        rating: rating ? Number(rating) : null,
        gardenId: gardenId ? Number(gardenId) : null,
        plantId: plantId ? Number(plantId) : null,
        userId: user.id,
      },
    });

    return NextResponse.json(feedback, { status: 201 });
  } catch (error) {
    console.error("Member CREATE feedback error:", error);
    return NextResponse.json(
      { error: "Failed to create feedback" },
      { status: 500 }
    );
  }
}