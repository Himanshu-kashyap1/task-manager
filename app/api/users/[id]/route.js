import { NextResponse } from "next/server";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { verifyToken } from "@/lib/auth";

/**
 * Route: /api/users/:id
 * Methods:
 *  - GET -> return single user (admin only)
 *  - PUT -> update user (admin only)
 *  - DELETE -> delete user (admin only)
 *
 * For simplicity all actions require admin role in this implementation.
 */

export async function GET(req, { params }) {
  try {
    await dbConnect();
    const token = req.headers.get("authorization")?.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    if (decoded.role !== "admin") return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const user = await User.findById(params.id).select("-password");
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });

    return NextResponse.json({ success: true, user });
  } catch (err) {
    console.error("GET /api/users/:id error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await dbConnect();
    const token = req.headers.get("authorization")?.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    if (decoded.role !== "admin") return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const { email, role, password } = body;

    const user = await User.findById(params.id);
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });

    if (email) user.email = email;
    if (role) user.role = role;
    if (password) user.password = password; // will be hashed in pre-save hook

    await user.save();

    return NextResponse.json({ success: true, user: { _id: user._id, email: user.email, role: user.role } });
  } catch (err) {
    console.error("PUT /api/users/:id error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await dbConnect();
    const token = req.headers.get("authorization")?.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    if (decoded.role !== "admin") return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });

    const user = await User.findById(params.id);
    if (!user) return NextResponse.json({ success: false, message: "User not found" }, { status: 404 });

    await user.deleteOne();

    return NextResponse.json({ success: true, message: "User deleted" });
  } catch (err) {
    console.error("DELETE /api/users/:id error:", err);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
