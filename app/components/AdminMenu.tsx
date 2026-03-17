"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div>
      {/* Hamburger Button */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 bg-green-600 text-white px-3 py-2 rounded"
      >
        ☰
      </button>

      {/* Menu Panel */}
      {open && (
        <div className="fixed top-0 left-0 h-full w-60 bg-white shadow-lg p-6 z-50">
          <h2 className="text-xl font-bold mb-6">Admin Menu</h2>

          <nav className="flex flex-col space-y-4">
            <Link href="/admin/plants">🌱 Plants Dashboard</Link>
            <Link href="/charts">📊 Analytics Charts</Link>
            <Link href="/historicalrecords">📜 Historical Records</Link>
            <Link href="/sms">📩 SMS Inbox</Link>
          </nav>

          <button
            onClick={() => setOpen(false)}
            className="mt-6 bg-gray-300 px-3 py-2 rounded"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}