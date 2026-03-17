import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

export async function PUT(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const body = await req.json();

  const updateData: any = { ...body };
  if (body.password) {
    updateData.password = await bcrypt.hash(body.password, SALT_ROUNDS);
  }

  const updatedUser = await prisma.user.update({
    where: { id: Number(id) },
    data: updateData,
  });

  const { password: _, ...userWithoutPassword } = updatedUser;
  return NextResponse.json(userWithoutPassword);
}

export async function DELETE(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  await prisma.user.delete({ where: { id: Number(id) } });
  return NextResponse.json({ message: "User deleted successfully" });
}
