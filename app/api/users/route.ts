import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export async function GET(req: NextRequest) {
  const search = req.nextUrl.searchParams.get("search") || "";
  const sortBy = (req.nextUrl.searchParams.get("sortBy") as string) || "id";
  const sortOrder = (req.nextUrl.searchParams.get("sortOrder") as "asc" | "desc") || "asc";

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ],
    },
    orderBy: { [sortBy]: sortOrder },
  });

  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email, phone, password, role, approved } = body;

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Name, Email & Password required" }, { status: 400 });
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json({ error: "Email already exists" }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const newUser = await prisma.user.create({
    data: { name, email, phone, password: hashedPassword, role: role || "member", approved: approved ?? false },
  });

  const { password: _, ...userWithoutPassword } = newUser;
  return NextResponse.json(userWithoutPassword);
}
