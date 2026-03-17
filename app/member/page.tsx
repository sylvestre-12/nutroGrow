"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import Link from "next/link"; // ✅ ADD THIS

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

export default function MemberDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // ================= FETCH USER =================
  useEffect(() => {
    async function fetchUser() {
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
          console.error("Fetch user error:", data.error);
        }
      } catch (err) {
        console.error("Fetch user failed:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, []);

  // ================= AVATAR UPLOAD =================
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

      if (!res.ok) {
        console.error("Avatar upload failed");
        return;
      }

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

  // ================= SAVE PROFILE =================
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
      console.error("Save profile failed:", err);
      alert("Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  // ================= NAVIGATE TO MANAGE GARDENS =================
  const goToGardens = () => {
    // pass user info via query params or state
    router.push(`/member/gardens?name=${encodeURIComponent(user?.name || "")}&phone=${encodeURIComponent(user?.phone || "")}`);
  };

  // ================= UI =================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-gray-700 dark:text-gray-300">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
        <p className="text-red-500 dark:text-red-400">You are not logged in.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
        Welcome back, {user.name} 👋
      </h1>

      <p className="text-gray-700 dark:text-gray-300 mb-4">
        Phone: {user.phone}
      </p>

      {/* Avatar */}
      <div className="relative mb-6">
        <img
          src={user.avatar || "/uploads/userprofile.png"}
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

      {/* Profile Info */}
      <div className="w-full max-w-md mt-2">
        {!editMode && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 transition-colors">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              Profile Information
            </h2>
            <p className="mb-2 text-gray-700 dark:text-gray-300">
              <strong>Bio:</strong> {user.bio || "Not set"}
            </p>
            <p className="mb-2 text-gray-700 dark:text-gray-300">
              <strong>City:</strong> {user.city || "Not set"}
            </p>
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              <strong>Country:</strong> {user.country || "Not set"}
            </p>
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

      {/* Go to Manage Gardens */}
      <button
        onClick={goToGardens}
        className="mt-6 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition"
      >
        Manage My Gardens
      </button>
      <Link href="/member/sms">
  <button
    className="mt-6 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition"
  >
    My SMS Inbox
  </button>
</Link>

  <Link href="/member/gardens">
  <button
    className="mt-6 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition"
  >
    Manage My Gardens
  </button>
</Link>


  <Link href="/member/plants">
  <button
    className="mt-6 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition"
  >
    Manage My Plants
  </button>
</Link>

 <Link href="/member/yield">
  <button
    className="mt-6 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition"
  >
    Manage My Yield
  </button>
</Link>
<Link href="/member/feedback">
  <button
    className="mt-6 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition"
  >
    Manage My Feedback
  </button>
</Link>
<Link href="/member/historicalrecords">
  <button
    className="mt-6 w-full max-w-md bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-md transition"
  >
    View historical Records
  </button>
</Link>
      
    </div>
  );
}
