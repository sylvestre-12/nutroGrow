"use client";

import { Card } from "@/app/components/Card";
import Link from "next/link";
import { useEffect, useState } from "react";

interface DashboardStats {
  usersCount: number;
  profilesCount: number;
  gardensCount: number;
  plantsCount: number;
  yieldPredictionsCount: number;
  feedbackCount: number;
}

interface User {
  name: string;
  phone: string;
  avatar: string | null;
  role: string;
  approved: boolean;
  bio: string | null;
  city: string | null;
  country: string | null;
}

// ===================== DASHBOARD COMPONENT =====================
export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    usersCount: 0,
    profilesCount: 0,
    gardensCount: 0,
    plantsCount: 0,
    yieldPredictionsCount: 0,
    feedbackCount: 0,
  });

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isClient, setIsClient] = useState(false); // ✅ prevent SSR hydration error
  const [menuOpen, setMenuOpen] = useState(false); // Hamburger menu

  // ===================== FETCH STATS & ADMIN PROFILE =====================
  useEffect(() => {
    setIsClient(true); // mark client render

    async function init() {
      // Fetch dashboard stats
      try {
        const res = await fetch("/api/admin/stats", { credentials: "include" });
        if (!res.ok) throw new Error("Failed to fetch stats");
        const dashboardStats = await res.json();
        setStats(dashboardStats);
      } catch (err) {
        console.error(err);
      }

      // Fetch logged-in admin profile
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (res.ok) {
          setUser({
            ...data,
            avatar: data.avatar || "/uploads/userprofile.png",
            bio: data.bio || "",
            city: data.city || "",
            country: data.country || "",
          });
        } else {
          console.error("Fetch admin error:", data.error);
        }
      } catch (err) {
        console.error("Fetch admin failed:", err);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, []);

  // ===================== AVATAR UPLOAD =====================
  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setUser((prev) =>
        prev ? { ...prev, avatar: reader.result as string } : prev
      );
    };
    reader.readAsDataURL(file);

    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setUploading(true);
      const res = await fetch("/api/users/avatar", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) return;
      const data = await res.json();
      setUser((prev) =>
        prev ? { ...prev, avatar: `${data.url}?t=${Date.now()}` } : prev
      );
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  }

  // ===================== SAVE PROFILE =====================
  async function handleSaveProfile() {
    if (!user) return;
    try {
      setSaving(true);
      const res = await fetch("/api/users/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio: user.bio,
          city: user.city,
          country: user.country,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to save profile");
        return;
      }
      alert("Profile updated successfully!");
      setEditMode(false);
    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  // ===================== LOADING STATE =====================
  if (!isClient || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-gray-700 dark:text-gray-300">Loading...</p>
      </div>
    );
  }

  return (
    <main className="p-6 bg-gray-100 dark:bg-gray-900 min-h-screen">

     {/* ===================== DASHBOARD BANNER ===================== */}
<div className="relative w-full mb-8 rounded-2xl overflow-hidden shadow-lg">
  <div className="absolute inset-0 bg-black/40 flex items-center justify-between px-6">
    {/* Hamburger now on the left */}
    <button
      onClick={() => setMenuOpen(!menuOpen)}
      className="text-white text-12xl bg-green-600 px-4 py-4 rounded-lg"
    >
      ☰
    </button>

    <h1 className="text-white text-xl sm:text-2xl md:text-3xl font-bold">
      NutriGrow Admin Dashboard
    </h1>
  </div>
</div>

      {/* ===================== SIDEBAR MENU ===================== */}
      {menuOpen && (
        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-6 mb-8 max-w-xs">
          <nav className="flex flex-col space-y-3 text-gray-700 dark:text-gray-300">
            <Link href="/admin/dashboard" className="hover:text-green-600">🏠 Dashboard</Link>
            <Link href="/users" className="hover:text-green-600">👥 Users</Link>
            <Link href="/profiles" className="hover:text-green-600">📄 Profiles</Link>
            <Link href="/gardens" className="hover:text-green-600">🌿 Gardens</Link>
            <Link href="/plants" className="hover:text-green-600">🌱 Plants</Link>
            <Link href="/yield" className="hover:text-green-600">📈 Yield Predictions</Link>
            <Link href="/feedback" className="hover:text-green-600">💬 Feedback</Link>
            <Link href="/charts" className="font-semibold text-green-600 hover:underline">📊 Charts & Analytics</Link>
          </nav>
        </div>
      )}

      {/* ===================== ADMIN PROFILE ===================== */}
{user && (
  <div className="flex flex-col items-center">
    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
      Welcome back, {user.name} 👋
    </h2>

    <p className="text-gray-700 dark:text-gray-300 mb-4">
      Phone: {user.phone || "Not set"}
    </p>

    {/* CLICKABLE AVATAR: only show if user has custom avatar */}
    {user.avatar && user.avatar !== "/uploads/userprofile.png" && (
      <div className="relative mb-6">
        <img
          src={user.avatar}
          alt="Avatar"
          className={`w-24 h-24 rounded-full border-2 border-green-500 cursor-pointer object-cover ${
            uploading ? "opacity-50" : ""
          }`}
          onClick={() => document.getElementById("avatarInput")?.click()}
        />
        {uploading && (
          <span className="absolute top-0 right-0 bg-green-600 text-white px-2 py-1 rounded-full text-xs">
            Uploading...
          </span>
        )}
      </div>
    )}

    <input
      type="file"
      id="avatarInput"
      accept="image/*"
      className="hidden"
      onChange={handleAvatarChange}
    />

    {user.avatar && user.avatar !== "/uploads/userprofile.png" && (
      <button
        onClick={() => setUser({ ...user, avatar: "/uploads/userprofile.png" })}
        className="mb-6 bg-gray-300 hover:bg-red-600 text-black py-2 px-4 rounded-xl transition"
      >
        Remove Profile Picture
      </button>
    )}

    {/* PROFILE INFO */}
    <div className="w-full max-w-md mt-2">
      {!editMode && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 transition-colors">
          <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
            Profile Information
          </h3>
          <p className="mb-2 text-gray-700 dark:text-gray-300"><strong>Bio:</strong> {user.bio || "Not set"}</p>
          <p className="mb-2 text-gray-700 dark:text-gray-300"><strong>City:</strong> {user.city || "Not set"}</p>
          <p className="mb-4 text-gray-700 dark:text-gray-300"><strong>Country:</strong> {user.country || "Not set"}</p>
          <button
            onClick={() => setEditMode(true)}
            className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold shadow-md transition-all duration-200"
          >
            Edit My Profile
          </button>
        </div>
      )}

      {editMode && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 transition-colors">
          <textarea
            value={user.bio || ""}
            onChange={(e) => setUser({ ...user, bio: e.target.value })}
            placeholder="Bio"
            className="w-full mb-4 p-3 border rounded-xl dark:bg-gray-700 dark:text-white"
          />
          <input
            type="text"
            value={user.city || ""}
            onChange={(e) => setUser({ ...user, city: e.target.value })}
            placeholder="City"
            className="w-full mb-4 p-3 border rounded-xl dark:bg-gray-700 dark:text-white"
          />
          <input
            type="text"
            value={user.country || ""}
            onChange={(e) => setUser({ ...user, country: e.target.value })}
            placeholder="Country"
            className="w-full mb-4 p-3 border rounded-xl dark:bg-gray-700 dark:text-white"
          />

          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold shadow-md transition-all duration-200 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>

          <button
            onClick={() => setEditMode(false)}
            className="w-full mt-3 bg-gray-500 hover:bg-gray-600 text-white py-3 rounded-xl font-semibold transition"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  </div>
)}

      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Admin management of System
      </h1>

      {/* ===================== DASHBOARD STATS ===================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
        <Link href="/users"><Card title="Total Users" value={stats.usersCount} /></Link>
        <Link href="/profiles"><Card title="Total Profiles" value={stats.profilesCount} /></Link>
        <Link href="/gardens"><Card title="Total Gardens" value={stats.gardensCount} /></Link>
        <Link href="/plants"><Card title="Total Plants" value={stats.plantsCount} /></Link>
        <Link href="/yield"><Card title="Yield Predictions" value={stats.yieldPredictionsCount} /></Link>
        <Link href="/feedback"><Card title="Feedbacks" value={stats.feedbackCount} /></Link>
      </div>

      {/* ===================== CHARTS QUICK ACCESS ===================== */}
      <div className="mt-8">
        <Link href="/scharts">
          <div className="bg-green-600 hover:bg-green-700 text-white p-6 rounded-2xl shadow-lg text-center transition">
            <h3 className="text-xl font-bold mb-2">View System Analytics</h3>
            <p>Open charts and health score trends</p>
          </div>
        </Link>
      </div>
    </main>
  );
}