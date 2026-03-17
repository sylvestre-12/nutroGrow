"use client";

import { useEffect, useState } from "react";

interface User {
  id: number;
  email: string;
}

interface Garden {
  id: number;
  name: string;
  location?: string;
  description?: string;
  imageUrl?: string;
  userId: number;
  user?: User;
}

export default function AdminGardenDashboard() {
  const [showForm, setShowForm] = useState(false);

  const [gardens, setGardens] = useState<Garden[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    location: "",
    description: "",
    image: null as File | null,
  });

  const [preview, setPreview] = useState<string | null>(null); // ✅ added preview

  // ---------------- FETCH ALL GARDENS ----------------
  const fetchGardens = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/gardens");
      if (!res.ok) throw new Error("Failed to fetch");
      const data: Garden[] = await res.json();
      setGardens(data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch gardens");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGardens();
  }, []);

  // ---------------- CREATE / UPDATE ----------------
  const saveGarden = async () => {
    if (!form.name) return alert("Garden name is required");

    try {
      let imageUrl = null;

      // ✅ Upload image first (fixed endpoint)
     // inside saveGarden()
if (form.image) {
  const formData = new FormData();
  formData.append("file", form.image);

  // Send gardenId if editing, otherwise send 0
  formData.append("gardenId", editingId?.toString() || "0");

  const uploadRes = await fetch("/api/gardens/upload", {
    method: "POST",
    body: formData,
  });

  const uploadData = await uploadRes.json();
  imageUrl = uploadData.url;
}

      if (editingId) {
        const res = await fetch(`/api/admin/gardens/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            location: form.location,
            description: form.description,
            imageUrl,
          }),
        });

        if (!res.ok) throw new Error("Failed to update garden");
        const updated = await res.json();
        setGardens(gardens.map((g) => (g.id === editingId ? updated : g)));
        setEditingId(null);
      } else {
        const res = await fetch("/api/admin/gardens", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            location: form.location,
            description: form.description,
            imageUrl,
          }),
        });

        if (!res.ok) throw new Error("Failed to create garden");
        const created = await res.json();
        setGardens([created, ...gardens]);
      }

      setForm({ name: "", location: "", description: "", image: null });
      setPreview(null); // ✅ reset preview
    } catch (err) {
      console.error(err);
      alert("Failed to save garden");
    }
  };

  // ---------------- DELETE ----------------
  const deleteGarden = async (id: number) => {
    if (!confirm("Delete this garden?")) return;
    try {
      await fetch(`/api/admin/gardens/${id}`, { method: "DELETE" });
      setGardens(gardens.filter((g) => g.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete garden");
    }
  };

  const startEdit = (garden: Garden) => {
    setEditingId(garden.id);
    setForm({
      name: garden.name,
      location: garden.location || "",
      description: garden.description || "",
      image: null,
    });
    setPreview(garden.imageUrl || null); // ✅ show existing image when editing
  };

  // ---------------- RENDER ----------------
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">
        Admin Dashboard - Manage Gardens
      </h1>

      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-4 bg-blue-600 text-white px-4 py-2 rounded"
      >
        {showForm ? "Close Form" : "Add New Garden"}
      </button>

      {showForm && (
        <div className="mb-6 border p-4 rounded bg-gray-100">
          <h2 className="font-semibold mb-2">
            {editingId ? "Edit Garden" : "Add New Garden"}
          </h2>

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

          <textarea
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          />

          {/* IMAGE INPUT */}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              setForm({ ...form, image: file });

              if (file) {
                setPreview(URL.createObjectURL(file)); // ✅ show preview
              }
            }}
            className="border p-2 rounded w-full mb-2"
          />

          {/* ✅ IMAGE PREVIEW */}
          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="w-24 h-24 object-cover rounded mb-2"
            />
          )}

          <button
            onClick={saveGarden}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            {editingId ? "Update Garden" : "Create Garden"}
          </button>
        </div>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : gardens.length === 0 ? (
        <p>No gardens available.</p>
      ) : (
        <table className="w-full border shadow">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2">Owner Email</th>
              <th className="border px-4 py-2">Garden Name</th>
              <th className="border px-4 py-2">Location</th>
              <th className="border px-4 py-2">Description</th>
              <th className="border px-4 py-2">Image</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {gardens.map((g) => (
              <tr key={g.id} className="hover:bg-gray-50">
                <td className="border px-4 py-2">
                  {g.user?.email || "No Owner"}
                </td>
                <td className="border px-4 py-2">{g.name}</td>
                <td className="border px-4 py-2">{g.location || "-"}</td>
                <td className="border px-4 py-2">{g.description || "-"}</td>

                <td className="border px-4 py-2">
                  {g.imageUrl ? (
                    <img
                      src={g.imageUrl}
                      alt="Garden"
                      className="w-16 h-16 object-cover rounded"
                    />
                  ) : (
                    "-"
                  )}
                </td>

                <td className="border px-4 py-2">
                  <button
                    onClick={() => deleteGarden(g.id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>

                  <button
                    onClick={() => {
                      setShowForm(true);
                      startEdit(g);
                    }}
                    className="bg-blue-500 text-white px-2 py-1 rounded ml-2"
                  >
                    Edit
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