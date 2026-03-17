import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/db";

// Configure nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

interface SignupRequestBody {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: string;
  approved?: boolean; // <-- allow client to send approved
}

export async function POST(req: Request) {
  try {
    const body: SignupRequestBody = await req.json();
    const { name, email, password, phone, role, approved } = body;

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email format." }, { status: 400 });
    }

    // Check password length
    if (password.length < 4) {
      return NextResponse.json(
        { error: "Password must be at least 4 characters long." },
        { status: 400 }
      );
    }

    // Check if email exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "Email already in use." }, { status: 409 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with profile **with default avatar**
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        role: role || "member",
        approved: approved ?? false, // <-- use value from request or default to false
        profile: {
          create: {
            avatarUrl: "/uploads/userprofile.png", // <-- ADD default avatar here
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        approved: true,
        createdAt: true,
        profile: true,
      },
    });

    // Notify admin via email
    try {
      await transporter.sendMail({
        from: `"NutriGrow System" <${process.env.EMAIL_USER}>`,
        to: "124tegeri@gmail.com",
        subject: "New Member Signup",
        text: `A new member has signed up:\n\nName: ${user.name}\nEmail: ${user.email}\n\nPlease approve this user in the system.`,
      });
      console.log("✅ Admin email sent successfully.");
    } catch (emailError) {
      console.error("❌ Failed to send admin email:", emailError);
    }

    return NextResponse.json(
      { message: "User created successfully. Admin notified.", user },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup Error:", error);
    return NextResponse.json({ error: "Internal server error." }, { status: 500 });
  }
}
