"use client";

import Link from "next/link";

export default function Hero() {
  return (
    <section className="flex flex-col md:flex-row items-center justify-between px-10 py-20 bg-green-50">
      
      <div className="max-w-xl">
        <h1 className="text-4xl font-bold text-green-700 mb-4">
          Smart Garden Monitoring
        </h1>

        <p className="text-gray-600 mb-6">
          NutriGrow helps farmers monitor plant health, predict yield,
          and improve garden productivity using smart analytics.
        </p>

        <Link
          href="/dashboard"
          className="inline-block bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
        >
          Open Dashboard
        </Link>
      </div>

      <img
        src="/images/Tomatogarden.jpg"
        alt="Tomato Garden"
        className="rounded-xl shadow-lg mt-10 md:mt-0 md:w-1/2"
      />

    </section>
  );
}