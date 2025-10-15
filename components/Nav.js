"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

/**
 * Simple Nav bar:
 * - Shows "Login" / "Register" when not authenticated.
 * - Shows "Dashboard", "Users" (if admin) and "Logout" when authenticated.
 * - Auth is detected from localStorage token (frontend-only).
 *
 * NOTE: This is purely UI-level; actual auth enforcement still happens on the backend.
 */

export default function Nav() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Read token and user info from localStorage (set by login)
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setUser(null);
        return;
      }
      const stored = localStorage.getItem("user");
      if (stored) {
        setUser(JSON.parse(stored));
      } else {
        setUser({}); // minimal truthy value
      }
    } catch (e) {
      setUser(null);
    }
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  }

  return (
    <header className="bg-white shadow-sm">
      <div className="container flex items-center justify-between py-4">
        <div className="flex items-center space-x-3">
          <Link href="/" className="text-xl font-semibold">
            TaskManager
          </Link>
          <span className="text-sm text-gray-500">— your tasks, organized</span>
        </div>

        <nav className="flex items-center space-x-4">
          {!user ? (
            <>
              <a href="/login" className="text-sm hover:underline">
                Login
              </a>
              <a href="/register" className="text-sm hover:underline">
                Register
              </a>
            </>
          ) : (
            <>
              <a href="/dashboard" className="text-sm hover:underline">
                Dashboard
              </a>
              {/* Show Users page for admin only; we store role in localStorage user object */}
              {user?.role === "admin" && (
                <a href="/users" className="text-sm hover:underline">
                  Users
                </a>
              )}
              <button
                onClick={handleLogout}
                className="px-3 py-1 rounded border text-sm hover:bg-gray-50"
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
