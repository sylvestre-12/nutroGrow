import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> } // 👈 IMPORTANT
) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ✅ unwrap params properly
    const { id } = await context.params;
    const receiverId = Number(id);

    const { message } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    if (isNaN(receiverId)) {
      return NextResponse.json(
        { error: "Invalid receiver ID" },
        { status: 400 }
      );
    }

    const sms = await prisma.smsNotification.create({
      data: {
        message: `[From ADMIN] ${message}`,
        sender: {
          connect: { id: user.id },
        },
        receiver: {
          connect: { id: receiverId },
        },
      },
    });

    return NextResponse.json({ success: true, sms });

  } catch (error) {
    console.error("SMS SEND ERROR:", error);
    return NextResponse.json(
      { error: "Failed to send SMS" },
      { status: 500 }
    );
  }
}