"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [dots, setDots] = useState("");

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((prev) => (prev.length >= 3 ? "" : prev + "."));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const timer = setTimeout(() => {
      if (token) {
        router.replace("/dashboard");
      } else {
        router.replace("/login");
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center font-sans">
      <div className="bg-white border border-gray-200 rounded-2xl px-10 py-8 flex flex-col items-center gap-4">

        {/* Spinner */}
        <div className="w-8 h-8 relative">
          <svg
            className="animate-spin text-gray-300"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            width="32"
            height="32"
          >
            <circle
              cx="16" cy="16" r="13"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray="60"
              strokeDashoffset="20"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Text */}
        <div className="text-center">
          <p className="text-sm font-medium text-gray-700">
            Redirecting{dots}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Checking your session
          </p>
        </div>

      </div>
    </div>
  );
}