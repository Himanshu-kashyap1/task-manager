import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";

/**
 * Route: /api/auth/me
 * Method: GET
 * Returns user info for the token.
 */

export async function GET(req) {
  try {
    await dbConnect();
    const token = req.headers.get("authorization")?.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const user = await User.findById(decoded.id).select("-password");
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });

    return NextResponse.json({ success: true, user });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
