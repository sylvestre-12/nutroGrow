"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Garden {
  id: number;
  name: string;
  location?: string;
  description?: string;
  imageUrl?: string;
}

export default function MemberGardenPage() {
  const router = useRouter();
  const [gardens, setGardens] = useState<Garden[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const initialFormState = {
    name: "",
    location: "",
    description: "",
  };

  const [form, setForm] = useState(initialFormState);
  const [imageFile, setImageFile] = useState<File | null>(null);

  // ================= FETCH =================
  useEffect(() => {
    async function fetchGardens() {
      try {
        const res = await fetch("/api/gardens", {
          credentials: "include",
        });

        if (res.status === 401) return router.push("/login");
        if (res.status === 403) {
          alert("Access denied.");
          return router.push("/");
        }

        const data = await res.json();
        setGardens(data);
      } catch (error) {
        console.error("Failed to fetch gardens:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchGardens();
  }, [router]);

  // ================= CREATE =================
  async function handleSaveGarden() {
    if (!form.name.trim()) {
      return alert("Garden name is required");
    }

    try {
      const res = await fetch("/api/gardens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) return alert(data.error || "Failed to create garden");

      // ================= IMAGE UPLOAD =================
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("gardenId", data.id.toString());

        const uploadRes = await fetch("/api/gardens/upload", {
          method: "POST",
          body: formData,
          credentials: "include",
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error("Upload failed");

        // ✅ Update Garden record in DB with uploaded URL
        const updateRes = await fetch(`/api/gardens/${data.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ imageUrl: uploadData.url }),
        });

        const updatedGarden = await updateRes.json();
        data.imageUrl = updatedGarden.imageUrl; // now saved in DB
      }

      setGardens((prev) => [data, ...prev]);
      setForm(initialFormState);
      setImageFile(null);
      setShowForm(false);
    } catch (error) {
      console.error("Error saving garden:", error);
      alert("Something went wrong");
    }
  }

  // ================= DELETE =================
  async function handleDeleteGarden(id: number) {
    if (!confirm("Delete this garden?")) return;

    try {
      const res = await fetch(`/api/gardens/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!res.ok) throw new Error();

      setGardens((prev) => prev.filter((g) => g.id !== id));
    } catch {
      alert("Failed to delete garden");
    }
  }

  // ================= IMAGE CHANGE =================
  const handleImageChange = async (id: number, file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("gardenId", id.toString());

    try {
      const res = await fetch("/api/gardens/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to upload image");

      // ✅ Update garden DB record immediately
      const uploadData = await res.json();
      await fetch(`/api/gardens/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ imageUrl: uploadData.url }),
      });

      // Update preview immediately
      setGardens((prev) =>
        prev.map((g) =>
          g.id === id ? { ...g, imageUrl: uploadData.url } : g
        )
      );
    } catch (err) {
      console.error(err);
      alert("Failed to upload image");
    }
  };

  if (loading) {
    return <p className="p-6 text-center text-gray-500">Loading...</p>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">My Gardens</h1>

      {/* FORM CARD */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Gardens</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl"
          >
            {showForm ? "Cancel" : "+ Add Garden"}
          </button>
        </div>

        {showForm && (
          <>
            <input
              placeholder="Garden Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="border p-2 rounded w-full mb-2"
            />

            <input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              className="border p-2 rounded w-full mb-2"
            />

            <input
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              className="border p-2 rounded w-full mb-2"
            />

            {/* IMAGE INPUT */}
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setImageFile(e.target.files?.[0] || null)
              }
              className="border p-2 rounded w-full mb-4"
            />

            <button
              onClick={handleSaveGarden}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded-xl font-semibold transition"
            >
              Save Garden
            </button>
          </>
        )}
      </div>

      {/* TABLE */}
      {gardens.length === 0 ? (
        <p className="text-center text-gray-500">No gardens yet.</p>
      ) : (
        <table className="w-full border shadow rounded-xl overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2">Image</th>
              <th className="border px-4 py-2">Name</th>
              <th className="border px-4 py-2">Location</th>
              <th className="border px-4 py-2">Description</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {gardens.map((g) => (
              <tr key={g.id} className="hover:bg-gray-50">
                <td className="border px-4 py-2">
                  <label className="cursor-pointer">
                    {g.imageUrl ? (
                      <img
                        src={g.imageUrl}
                        alt="Garden"
                        className="w-16 h-16 object-cover rounded mb-1"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-gray-200 flex items-center justify-center rounded mb-1">
                        +
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        e.target.files?.[0] &&
                        handleImageChange(g.id, e.target.files[0])
                      }
                    />
                  </label>
                </td>

                <td className="border px-4 py-2">{g.name}</td>
                <td className="border px-4 py-2">{g.location || "-"}</td>
                <td className="border px-4 py-2">{g.description || "-"}</td>
                <td className="border px-4 py-2">
                  <button
                    onClick={() => handleDeleteGarden(g.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}