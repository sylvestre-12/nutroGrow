import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    // ================= UPLOAD DIR =================
    const uploadDir = path.join(process.cwd(), "public/uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // ================= READ FORM =================
    const formData = await req.formData();
    const file = formData.get("avatar") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    // ================= VALIDATION =================
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only images are allowed" },
        { status: 400 }
      );
    }

    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Image must be less than 2MB" },
        { status: 400 }
      );
    }

    // ================= SAVE FILE =================
    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = path.extname(file.name);
    const fileName = `avatar-${Date.now()}${ext}`;
    const filePath = path.join(uploadDir, fileName);

    fs.writeFileSync(filePath, buffer);

    // ================= AUTH (JWT) =================
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").map((c) => {
        const [key, ...v] = c.split("=");
        return [key, decodeURIComponent(v.join("="))];
      })
    );

    const token = cookies["nutrigrow_token"];
    if (!token) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET!
    ) as { id: number };

    const userId = payload.id;

    // ================= DB =================
    const profile = await prisma.profile.upsert({
      where: { userId },
      create: {
        userId,
        avatarUrl: `/uploads/${fileName}`,
      },
      update: {
        avatarUrl: `/uploads/${fileName}`,
      },
    });

    // ================= RESPONSE =================
    return NextResponse.json({
      url: profile.avatarUrl,
    });
  } catch (error) {
    console.error("Avatar upload failed:", error);
    return NextResponse.json(
      { error: "Avatar upload failed" },
      { status: 500 }
    );
  }
}
