import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

/* ================= GET USER FROM COOKIE ================= */

function getUserIdFromRequest(req: NextRequest) {
  try {
    const token = req.cookies.get("nutrigrow_token")?.value;
    if (!token) return null;

    const payload = jwt.verify(token, JWT_SECRET) as { id: number };
    return payload.id;
  } catch {
    return null;
  }
}

/* ================= GET YIELDS ================= */

export async function GET(req: NextRequest) {
  try {
    const userId = getUserIdFromRequest(req);

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const yields = await prisma.yieldPrediction.findMany({
      where: {
        plant: {
          garden: {
            userId: userId,
          },
        },
      },
      include: {
        plant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(yields);

  } catch (error) {

    console.error("GET /api/yield error:", error);

    return NextResponse.json(
      { error: "Failed to fetch yields" },
      { status: 500 }
    );

  }
}

/* ================= CREATE YIELD ================= */

export async function POST(req: NextRequest) {

  try {

    const userId = getUserIdFromRequest(req);

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const { plantId, expectedYield, expectedHarvest } = body;

    if (!plantId || !expectedYield || !expectedHarvest) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    /* 🔐 VERIFY PLANT BELONGS TO USER */

    const plant = await prisma.plant.findFirst({
      where: {
        id: Number(plantId),
        garden: {
          userId: userId,
        },
      },
    });

    if (!plant) {
      return NextResponse.json(
        { error: "You cannot add yield to this plant" },
        { status: 403 }
      );
    }

    const newYield = await prisma.yieldPrediction.create({
      data: {
        plantId: Number(plantId),
        expectedYield: Number(expectedYield),
        expectedHarvest: new Date(expectedHarvest),
      },
      include: {
        plant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return NextResponse.json(newYield, { status: 201 });

  } catch (error) {

    console.error("POST /api/yield error:", error);

    return NextResponse.json(
      { error: "Failed to create yield" },
      { status: 500 }
    );

  }

}