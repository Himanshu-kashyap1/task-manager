"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div className="text-center py-20">
      <h1 className="text-2xl font-bold">Welcome to TaskManager</h1>
      <p className="mt-4 text-gray-600">Redirecting...</p>
    </div>
  );
}
