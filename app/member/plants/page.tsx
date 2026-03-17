"use client";

import { useEffect, useState } from "react";

interface Plant {
  id: number;
  name: string;
  type?: string;
  soilHealth?: string;
  growthStage?: string;
  imageUrl?: string;
  garden: {
    id: number;
    name: string;
  };
}

interface Garden {
  id: number;
  name: string;
}

export default function MemberPlantsPage() {

  const [gardens, setGardens] = useState<Garden[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    name: "",
    type: "",
    soilHealth: "",
    growthStage: "",
    gardenId: "",
  });

  // ================= FETCH DATA =================

  useEffect(() => {

    async function fetchData() {

      try {

        const [gardensRes, plantsRes] = await Promise.all([
          fetch("/api/gardens"),
          fetch("/api/plants"),
        ]);

        const gardensData: Garden[] = await gardensRes.json();
        const plantsData: Plant[] = await plantsRes.json();

        setGardens(gardensData);
        setPlants(plantsData);

        if (gardensData.length > 0) {
          setForm((prev) => ({
            ...prev,
            gardenId: gardensData[0].id.toString(),
          }));
        }

      } catch (err) {

        console.error(err);
        alert("Failed to fetch data");

      } finally {

        setLoading(false);

      }

    }

    fetchData();

  }, []);

  // ================= CREATE PLANT =================

  async function handleSavePlant() {

    if (!form.name || !form.gardenId) {
      return alert("Plant name and garden are required");
    }

    try {

      setSaving(true);

      const res = await fetch("/api/plants", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          gardenId: Number(form.gardenId),
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        return alert(err.error || "Failed to create plant");
      }

      const newPlant: Plant = await res.json();

      // ================= IMAGE UPLOAD =================

      if (imageFile) {

        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("plantId", newPlant.id.toString());

        const uploadRes = await fetch("/api/plants/upload", {
          method: "POST",
          body: formData,
        });

        const uploadData = await uploadRes.json();

        newPlant.imageUrl = uploadData.url;

      }

      // ✅ better state update (prevents stale state)

      setPlants((prev) => [newPlant, ...prev]);

      setForm({
        name: "",
        type: "",
        soilHealth: "",
        growthStage: "",
        gardenId: form.gardenId,
      });

      setImageFile(null);
      setShowForm(false);

      alert("Plant created successfully!");

    } catch (err) {

      console.error(err);
      alert("Something went wrong");

    } finally {

      setSaving(false);

    }

  }

  // ================= DELETE PLANT =================

  async function handleDeletePlant(id: number) {

    if (!confirm("Delete this plant?")) return;

    try {

      const res = await fetch(`/api/plants/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        throw new Error("Failed to delete plant");
      }

      setPlants((prev) => prev.filter((p) => p.id !== id));

    } catch (err) {

      console.error(err);
      alert("Failed to delete plant");

    }

  }

  // ================= UPDATE IMAGE =================

  async function handleImageChange(
    e: React.ChangeEvent<HTMLInputElement>,
    plant: Plant
  ) {

    const file = e.target.files?.[0];

    if (!file) return;

    try {

      const formData = new FormData();

      formData.append("file", file);
      formData.append("plantId", plant.id.toString());

      const res = await fetch("/api/plants/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      setPlants((prev) =>
        prev.map((p) =>
          p.id === plant.id
            ? { ...p, imageUrl: data.url }
            : p
        )
      );

    } catch (err) {

      console.error(err);
      alert("Failed to upload image");

    }

  }

  // ================= LOADING =================

  if (loading) {
    return (
      <p className="p-6 text-center text-gray-500">
        Loading...
      </p>
    );
  }

  return (

    <div className="p-6 max-w-7xl mx-auto">

      <h1 className="text-3xl font-bold mb-6 text-center">
        My Plants
      </h1>

      {/* ================= FORM ================= */}

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">

        <div className="flex justify-between items-center mb-4">

          <h2 className="text-xl font-semibold">
            Add a New Plant
          </h2>

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl"
          >
            {showForm ? "Cancel" : "+ Add Plant"}
          </button>

        </div>

        {showForm && (
          <>

            <input
              placeholder="Plant Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              className="border p-2 rounded w-full mb-2"
            />

            <input
              placeholder="Plant Type"
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value })
              }
              className="border p-2 rounded w-full mb-2"
            />

            <input
              placeholder="Soil Health"
              value={form.soilHealth}
              onChange={(e) =>
                setForm({ ...form, soilHealth: e.target.value })
              }
              className="border p-2 rounded w-full mb-2"
            />

            <input
              placeholder="Growth Stage"
              value={form.growthStage}
              onChange={(e) =>
                setForm({ ...form, growthStage: e.target.value })
              }
              className="border p-2 rounded w-full mb-2"
            />

            <select
              value={form.gardenId}
              onChange={(e) =>
                setForm({ ...form, gardenId: e.target.value })
              }
              className="border p-2 rounded w-full mb-2"
            >

              <option value="">
                Select Garden
              </option>

              {gardens.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}

            </select>

            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setImageFile(e.target.files?.[0] || null)
              }
              className="border p-2 rounded w-full mb-4"
            />

            <button
              onClick={handleSavePlant}
              disabled={saving}
              className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-xl font-semibold transition disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Plant"}
            </button>

          </>
        )}

      </div>

      {/* ================= TABLE ================= */}

      {plants.length === 0 ? (

        <p className="text-center text-gray-500">
          No plants yet.
        </p>

      ) : (

        <table className="w-full border shadow rounded-xl overflow-hidden">

          <thead className="bg-gray-100">

            <tr>
              <th className="border px-4 py-2">Image</th>
              <th className="border px-4 py-2">Garden</th>
              <th className="border px-4 py-2">Name</th>
              <th className="border px-4 py-2">Type</th>
              <th className="border px-4 py-2">Soil Health</th>
              <th className="border px-4 py-2">Growth Stage</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>

          </thead>

          <tbody>

            {plants.map((p) => (

              <tr key={p.id} className="hover:bg-gray-50">

                <td className="border px-4 py-2">

                  <label className="cursor-pointer">

                    {p.imageUrl ? (

                      <img
                        src={p.imageUrl}
                        alt="Plant"
                        className="w-16 h-16 object-cover rounded"
                      />

                    ) : (

                      <div className="w-16 h-16 bg-gray-200 flex items-center justify-center rounded text-gray-500">
                        +
                      </div>

                    )}

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageChange(e, p)}
                    />

                  </label>

                </td>

                <td className="border px-4 py-2">
                  {p.garden.name}
                </td>

                <td className="border px-4 py-2">
                  {p.name}
                </td>

                <td className="border px-4 py-2">
                  {p.type || "-"}
                </td>

                <td className="border px-4 py-2">
                  {p.soilHealth || "-"}
                </td>

                <td className="border px-4 py-2">
                  {p.growthStage || "-"}
                </td>

                <td className="border px-4 py-2">

                  <button
                    onClick={() => handleDeletePlant(p.id)}
                    className="bg-red-500 text-white px-3 py-1 rounded-lg"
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