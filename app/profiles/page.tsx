"use client";

import { useEffect, useState } from "react";

type User = { id: number; email: string };
type Profile = {
  id: number;
  bio: string | null;
  city: string | null;
  country: string | null;
  avatarUrl: string | null;
  user: User | null;
};

const DEFAULT_AVATAR = "/uploads/userprofile.png";

export default function ProfileTable() {
  const [mounted, setMounted] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchEmail, setSearchEmail] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    email: "",
    bio: "",
    city: "",
    country: "",
    avatarUrl: DEFAULT_AVATAR,
  });

  useEffect(() => {
    setMounted(true);
    fetchProfiles();
  }, []);

  // ================= FETCH =================
  const fetchProfiles = async (email?: string) => {
    setLoading(true);
    try {
      const url = email
        ? `/api/profiles?email=${encodeURIComponent(email)}`
        : "/api/profiles";
      const res = await fetch(url);
      const data = await res.json();
      setProfiles(data);
    } catch (err) {
      console.error("Fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  // ================= UPDATE =================
  const saveProfile = async () => {
    if (!editingId) return;

    try {
      await fetch("/api/profiles", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form), // send email + fields
      });
      resetForm();
      fetchProfiles();
    } catch (err) {
      console.error("Update failed", err);
    }
  };

  // ================= DELETE =================
  const deleteProfile = async (p: Profile) => {
    if (!confirm("Delete this profile?")) return;

    try {
      await fetch("/api/profiles", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: p.user?.email }),
      });
      setProfiles((prev) => prev.filter((profile) => profile.id !== p.id));
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  // ================= AVATAR UPLOAD =================
  const handleAvatarUpload = async (file: File) => {
    const formData = new FormData();
    formData.append("avatar", file);

    const res = await fetch("/api/users/avatar", {
  method: "POST",
  body: formData,
});

    const data = await res.json();
    if (!res.ok) return console.error("Upload failed:", data.error);

    setForm((prev) => ({ ...prev, avatarUrl: data.url }));

    if (editingId) {
      setProfiles((prev) =>
        prev.map((p) => (p.id === editingId ? { ...p, avatarUrl: data.url } : p))
      );
    }
  };

  // ================= HELPERS =================
  const startEdit = (p: Profile) => {
    setEditingId(p.id);
    setForm({
      email: p.user?.email ?? "",
      bio: p.bio ?? "",
      city: p.city ?? "",
      country: p.country ?? "",
      avatarUrl: p.avatarUrl ?? DEFAULT_AVATAR,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({ email: "", bio: "", city: "", country: "", avatarUrl: DEFAULT_AVATAR });
  };

  const triggerFileInput = (id: number) => {
    const input = document.getElementById(`fileInput-${id}`);
    input?.click();
  };

  if (!mounted) return null;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Profile Management</h1>

      {/* SEARCH */}
      <div className="flex gap-2 mb-4">
        <input
          placeholder="Search by email"
          value={searchEmail}
          onChange={(e) => setSearchEmail(e.target.value)}
          className="border px-3 py-2 rounded w-64"
        />
        <button onClick={() => fetchProfiles(searchEmail)} className="bg-blue-600 text-white px-4 py-2 rounded">
          Search
        </button>
        <button
          onClick={() => {
            setSearchEmail("");
            fetchProfiles();
          }}
          className="bg-gray-500 text-white px-4 py-2 rounded"
        >
          Reset
        </button>
      </div>

      {/* EDIT FORM */}
      {editingId && (
        <div className="border p-4 rounded mb-6 bg-white shadow">
          <h2 className="font-semibold mb-3">Edit Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input value={form.email} disabled className="border p-2 rounded bg-gray-100 cursor-not-allowed" />
            <input placeholder="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="border p-2 rounded" />
            <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="border p-2 rounded" />
            <input placeholder="Country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} className="border p-2 rounded" />
          </div>

          <div className="mt-3">
            <input
              type="file"
              id={`fileInput-${editingId}`}
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files && handleAvatarUpload(e.target.files[0])}
            />
            <img
              src={form.avatarUrl}
              className="w-16 h-16 rounded-full mt-2 cursor-pointer"
              onClick={() => triggerFileInput(editingId)}
            />
          </div>

          <div className="mt-4 flex gap-2">
            <button onClick={saveProfile} className="bg-green-600 text-white px-4 py-2 rounded">
              Save Changes
            </button>
            <button onClick={resetForm} className="bg-gray-500 text-white px-4 py-2 rounded">
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* TABLE */}
      <table className="w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Picture</th>
            <th className="border p-2">Email</th>
            <th className="border p-2">Bio</th>
            <th className="border p-2">City</th>
            <th className="border p-2">Country</th>
            <th className="border p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={6} className="text-center p-4">
                Loading...
              </td>
            </tr>
          ) : (
            profiles.map((p) => (
              <tr key={p.id} className="text-center">
                <td className="border p-2">
                  <input
                    type="file"
                    id={`fileInput-${p.id}`}
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files && handleAvatarUpload(e.target.files[0])}
                  />
                  <img
                    src={p.avatarUrl || DEFAULT_AVATAR}
                    className="w-10 h-10 rounded-full mx-auto cursor-pointer"
                    onClick={() => triggerFileInput(p.id)}
                  />
                </td>
                <td className="border p-2">{p.user?.email}</td>
                <td className="border p-2">{p.bio}</td>
                <td className="border p-2">{p.city}</td>
                <td className="border p-2">{p.country}</td>
                <td className="border p-2 space-x-2">
                  <button onClick={() => startEdit(p)} className="bg-yellow-500 text-white px-2 py-1 rounded">
                    Edit
                  </button>
                  <button onClick={() => deleteProfile(p)} className="bg-red-500 text-white px-2 py-1 rounded">
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
