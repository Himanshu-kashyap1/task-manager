import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

/**
 * Route: /api/users
 * Methods:
 *  - GET -> list users (admin only)
 *  - POST -> create a new user (admin only; registration endpoint exists at /api/auth/register)
 */

export async function GET(req) {
  try {
    await dbConnect();

    const token = req.headers.get("authorization")?.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    if (decoded.role !== "admin") {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    // basic pagination
    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "50");
    const skip = (page - 1) * limit;

    const users = await User.find().skip(skip).limit(limit).select("-password").sort({ createdAt: -1 });
    const total = await User.countDocuments();

    return NextResponse.json({ success: true, users, total });
  } catch (err) {
    console.error("GET /api/users error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await dbConnect();

    const token = req.headers.get("authorization")?.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    if (decoded.role !== "admin") {
      return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { email, password, role } = body;
    if (!email || !password) return NextResponse.json({ success: false, message: "Email and password are required" }, { status: 400 });

    // check exists
    const existing = await User.findOne({ email });
    if (existing) return NextResponse.json({ success: false, message: "User already exists" }, { status: 400 });

    const user = await User.create({ email, password, role: role || "user" });

    return NextResponse.json({ success: true, user: { _id: user._id, email: user.email, role: user.role } });
  } catch (err) {
    console.error("POST /api/users error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
