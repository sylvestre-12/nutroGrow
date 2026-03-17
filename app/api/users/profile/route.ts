import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const { bio, city, country } = await req.json();

    // ===== Get logged-in user ID from JWT in cookies =====
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").map((c) => {
        const [key, ...v] = c.split("=");
        return [key, decodeURIComponent(v.join("="))];
      })
    );

    const token = cookies["nutrigrow_token"];
    if (!token) return NextResponse.json({ error: "Not logged in" }, { status: 401 });

    const payload = jwt.verify(token, process.env.JWT_SECRET!) as any;
    const userId = payload.id;

    // ===== Upsert profile (update if exists, create if not) =====
    const profile = await prisma.profile.upsert({
      where: { userId },
      create: {
        userId,
        bio: bio || "",
        city: city || "",
        country: country || "",
        avatarUrl: "/uploads/userprofile.png", // default avatar
      },
      update: {
        bio: bio || "",
        city: city || "",
        country: country || "",
      },
    });

    return NextResponse.json({ message: "Profile updated", profile });
  } catch (err) {
    console.error("Profile update failed:", err);
    return NextResponse.json({ error: "Profile update failed" }, { status: 500 });
  }
}
