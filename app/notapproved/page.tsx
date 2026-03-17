"use client";

import { useEffect, useState } from "react";

interface User {
  name: string;
  phone: string;
  avatar: string | null;
  approved: boolean;
}

export default function NotApprovedPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // ================= FETCH CURRENT USER =================
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();

        if (res.ok) {
          setUser(data);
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

    // Validate image
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image must be less than 2MB");
      return;
    }

    // Preview immediately
    const reader = new FileReader();
    reader.onload = () => {
      setUser((prev) =>
        prev ? { ...prev, avatar: reader.result as string } : prev
      );
    };
    reader.readAsDataURL(file);

    // Upload to server
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      setUploading(true);
      const res = await fetch("/api/user/avatar", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        console.error("Upload failed:", err.error);
        return;
      }

      const data = await res.json();

      // Update avatar from server (cache-busted)
      setUser((prev) =>
        prev ? { ...prev, avatar: `${data.avatar}?t=${Date.now()}` } : prev
      );
    } catch (err) {
      console.error("Upload failed:", err);
    } finally {
      setUploading(false);
    }
  }

  // ================= UI STATES =================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-yellow-50 dark:bg-yellow-900">
        <p className="text-yellow-700 dark:text-yellow-300">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-yellow-50 dark:bg-yellow-900">
        <p className="text-red-500">You are not logged in.</p>
      </div>
    );
  }

  // ================= PAGE =================
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-yellow-50 dark:bg-yellow-900 p-6">
      <h1 className="text-3xl font-bold text-yellow-800 dark:text-yellow-200 mb-6">
        Account Pending Approval ⏳
      </h1>

      {/* CLICKABLE AVATAR */}
      <div className="relative mb-4">
        <img
          src={user.avatar || "/default-avatar.png"}
          alt="Avatar"
          className={`w-24 h-24 rounded-full border-2 border-yellow-500 cursor-pointer object-cover ${
            uploading ? "opacity-50" : ""
          }`}
          onClick={() =>
            document.getElementById("avatarInput")?.click()
          }
        />

        {uploading && (
          <span className="absolute top-0 right-0 bg-yellow-600 text-white px-2 py-1 rounded-full text-xs">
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

      {/* USER INFO */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 text-center">
        <p className="text-lg font-semibold text-gray-900 dark:text-white">
          {user.name}
        </p>
        <p className="text-gray-700 dark:text-gray-300 mt-2">
          Phone: {user.phone}
        </p>
      </div>

      <p className="text-yellow-700 dark:text-yellow-300 mt-6 text-center max-w-md">
        Please wait for an administrator to approve your account before accessing
        the member dashboard.
      </p>
    </div>
  );
}
