import { NextResponse } from "next/server";

/**
 * Edge-compatible middleware:
 * - Runs on every /api/* request except /api/auth/*
 * - Only checks if a token exists in Authorization header or cookie
 * - Actual JWT verification happens in route.js files
 */

export function middleware(req) {
  const url = req.nextUrl.clone();

  // Allow auth routes without token
  if (url.pathname.startsWith("/api/auth")) return NextResponse.next();

  // Check Authorization header or cookie
  const authHeader = req.headers.get("authorization");
  const cookieToken = req.cookies.get("token")?.value;
  const token = authHeader?.split(" ")[1] || cookieToken;

  if (!token) {
    return NextResponse.json({ success: false, message: "Unauthorized - No token" }, { status: 401 });
  }

  // Let it pass — route handlers will verify JWT fully
  return NextResponse.next();
}

// Apply only to API routes
export const config = {
  matcher: ["/api/:path*"]
};
