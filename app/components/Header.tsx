"use client";
import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-white dark:bg-gray-900 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-bold text-green-600">
          NutriGrow 🌱
        </Link>

        <nav className="hidden md:flex gap-6 text-gray-700 dark:text-gray-200">
          <Link href="/">Home</Link>
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/gardens">Gardens</Link>
          <Link href="/nutrition">Nutrition</Link>
          <Link
            href="/auth/signup"
            className="bg-green-600 text-white px-4 py-2 rounded-xl"
          >
            Join
          </Link>
        </nav>
      </div>
    </header>
  );
}