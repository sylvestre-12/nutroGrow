import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/db"; // make sure this is your prisma client

export async function GET(req: Request) {
  try {
    // Parse cookies from request headers
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").map((c) => {
        const [key, ...v] = c.split("=");
        return [key, decodeURIComponent(v.join("="))];
      })
    );

    const token = cookies["nutrigrow_token"];
    if (!token) {
      return NextResponse.json({ error: "No token" }, { status: 401 });
    }

    // Verify JWT
    const payload: any = jwt.verify(token, process.env.JWT_SECRET!);

    // Fetch user from DB including profile
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      include: { profile: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || "Not set",
      role: user.role,
      approved: user.approved,
      avatar: user.profile?.avatarUrl || "/uploads/userprofile.png", // default avatar
      bio: user.profile?.bio || "",
      city: user.profile?.city || "",
      country: user.profile?.country || "",
    });
  } catch (err) {
    console.error("Me API error:", err);
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
  }
}
