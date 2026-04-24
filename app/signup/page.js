"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import API from "@/lib/api";

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "", color: "" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  const levels = [
    { score: 1, label: "Weak", color: "bg-red-400" },
    { score: 2, label: "Fair", color: "bg-yellow-400" },
    { score: 3, label: "Strong", color: "bg-green-500" },
  ];
  return levels[score - 1] || { score: 0, label: "", color: "" };
}

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();

  const strength = getPasswordStrength(password);

  const handleSignup = async () => {
    setError(null);
    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      await API.post("/auth/signup", {
        name: name.trim(),
        email: email.trim(),
        password,
      });
      setSuccess(true);
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) {
      setError(err.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSignup();
  };

  const strengthBars = Array.from({ length: 3 }, (_, i) => i < strength.score);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 font-sans">
      <div className="w-full max-w-sm border border-gray-200 rounded-xl p-8 bg-white">

        <div className="w-9 h-9 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center mb-4">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="5" r="3" stroke="#888" strokeWidth="1.2" />
            <path d="M2 13.5c0-2.485 2.686-4.5 6-4.5s6 2.015 6 4.5" stroke="#888" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </div>

        <h2 className="text-lg font-medium text-gray-900 mb-1">Create an account</h2>
        <p className="text-sm text-gray-500 mb-6">Start managing your tasks today</p>

        {error && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2 mb-4">
            Account created! Redirecting to login...
          </div>
        )}

        <div className="flex flex-col gap-3 mb-4">

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Full name
            </label>
            <input
              type="text"
              placeholder="Jane Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="name"
              className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-400 transition-colors bg-white text-gray-900 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="email"
              className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-400 transition-colors bg-white text-gray-900 placeholder-gray-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              autoComplete="new-password"
              className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-400 transition-colors bg-white text-gray-900 placeholder-gray-400"
            />
            {password.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {strengthBars.map((filled, i) => (
                    <div
                      key={i}
                      className={`flex-1 h-1 rounded-full transition-colors ${
                        filled ? strength.color : "bg-gray-100"
                      }`}
                    />
                  ))}
                </div>
                <p
                  className={`text-xs ${
                    strength.score === 1
                      ? "text-red-500"
                      : strength.score === 2
                      ? "text-yellow-500"
                      : "text-green-600"
                  }`}
                >
                  {strength.label}
                  {strength.score < 3 && " — add numbers or symbols to strengthen"}
                </p>
              </div>
            )}
          </div>

        </div>

        <button
          onClick={handleSignup}
          disabled={loading || success}
          className="w-full h-9 text-sm font-medium border border-gray-300 rounded-lg bg-white text-gray-900 hover:bg-gray-50 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>

        <div className="border-t border-gray-100 mt-5 pt-5 text-center">
          <p className="text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}