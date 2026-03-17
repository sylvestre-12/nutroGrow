// File: /lib/auth.ts
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

interface TokenPayload {
  id: number;
  email: string;
}

export async function getCurrentUser() {
  try {
    // Always await cookies() in Next.js 13+
    const cookieStore = await cookies();

    // Match the cookie name used when logging in
    const token = cookieStore.get("nutrigrow_token")?.value;
    if (!token) return null;

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;

    // Find user in database
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      include: { profile: true }, // optional: include profile if needed
    });

    if (!user) return null;
    return user;
  } catch (err) {
    console.error("getCurrentUser error:", err);
    return null;
  }
}
