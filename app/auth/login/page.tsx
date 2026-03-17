"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const otpRef = useRef<HTMLInputElement>(null);

  useEffect(() => setMounted(true), []);

  // autofocus OTP field
  useEffect(() => {
    if (otpStep && otpRef.current) {
      otpRef.current.focus();
    }
  }, [otpStep]);

  if (!mounted) return null;

  // ================= LOGIN SUBMIT =================
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Login failed");
        return;
      }

      if (data.role === "admin") {
        setOtpStep(true);
        alert("OTP sent to admin email. Please check your inbox.");
        return;
      }

      if (data.role === "member") {
        if (data.approved) {
          router.push("/member");
        } else {
          router.push("/notapproved");
        }
        return;
      }

      setError("You are not allowed to log in.");
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ================= OTP SUBMIT =================
  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpInput.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "OTP verification failed");
        return;
      }

      alert("Admin login successful!");
      router.push("/admin");
    } catch (err) {
      console.error(err);
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900 px-4">
      {!otpStep ? (
        <form
          onSubmit={handleLoginSubmit}
          className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md space-y-4"
        >
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-4">
            Login
          </h2>

          {error && <p className="text-red-500 text-center">{error}</p>}

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 dark:bg-gray-700 dark:text-white transition"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 dark:bg-gray-700 dark:text-white transition"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold shadow-md transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <div className="text-center mt-4 space-y-2">
            <p className="text-gray-600 dark:text-gray-300">
              Don't have an account?{" "}
              <Link href="/auth/signup" className="text-green-500 font-medium hover:underline">
                Sign Up
              </Link>
            </p>
            <p className="text-gray-600 dark:text-gray-300">
              Forgot password?{" "}
              <Link href="/auth/reset-password" className="text-green-500 font-medium hover:underline">
                Reset Password
              </Link>
            </p>
            <Link href="/" className="inline-block text-green-500 font-medium hover:underline">
              &larr; Back to Home
            </Link>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleOtpSubmit}
          className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl w-full max-w-md space-y-4"
        >
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-4">
            Enter OTP
          </h2>

          {error && <p className="text-red-500 text-center">{error}</p>}

          <input
            ref={otpRef}
            type="text"
            placeholder="Enter OTP"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value)}
            required
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-700 dark:text-white transition"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-semibold shadow-md transition"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

          <Link href="/" className="block text-center mt-4 text-green-500 font-medium hover:underline">
            &larr; Back to Home
          </Link>
        </form>
      )}
    </div>
  );
}