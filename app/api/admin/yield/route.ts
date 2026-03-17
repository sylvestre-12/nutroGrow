import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

// ====================== GET & POST ======================
export async function GET(req: Request) {
  try {
    // Parse cookies
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").map((c) => {
        const [key, ...v] = c.split("=");
        return [key, decodeURIComponent(v.join("="))];
      })
    );

    const token = cookies["nutrigrow_token"];
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Verify JWT
    const payload: any = jwt.verify(token, JWT_SECRET);
    if (payload.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Fetch all yields
    const yields = await prisma.yieldPrediction.findMany({
      include: {
        plant: {
          include: {
            garden: {
              include: {
                user: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(yields);
  } catch (err) {
    console.error("GET /admin/yield error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const cookieHeader = req.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
      cookieHeader.split("; ").map((c) => {
        const [key, ...v] = c.split("=");
        return [key, decodeURIComponent(v.join("="))];
      })
    );

    const token = cookies["nutrigrow_token"];
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload: any = jwt.verify(token, JWT_SECRET);
    if (payload.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { plantId, expectedYield, expectedHarvest } = body;

    if (!plantId || !expectedYield || !expectedHarvest) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Create new yield
    const newYield = await prisma.yieldPrediction.create({
      data: {
        plantId: Number(plantId),
        expectedYield: Number(expectedYield),
        expectedHarvest: new Date(expectedHarvest),
      },
      include: {
        plant: {
          include: {
            garden: {
              include: { user: true },
            },
          },
        },
      },
    });

    return NextResponse.json(newYield, { status: 201 });
  } catch (err) {
    console.error("POST /admin/yield error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
