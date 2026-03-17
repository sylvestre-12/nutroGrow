"use client";

import { useEffect, useState } from "react";

interface Plant {
  id: number;
  name: string;
}

interface YieldPrediction {
  id: number;
  plant: Plant;
  expectedYield: number;
  expectedHarvest: string;
  createdAt: string;
}

export default function MemberYieldPage() {

  const [yields, setYields] = useState<YieldPrediction[]>([]);
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    plantId: "",
    expectedYield: "",
    expectedHarvest: "",
  });

  // ================= FETCH DATA =================

  const fetchData = async () => {

    try {

      const [yieldRes, plantRes] = await Promise.all([
        fetch("/api/yield"),
        fetch("/api/plants"),
      ]);

      if (!yieldRes.ok) throw new Error("Unauthorized");

      const yieldData = await yieldRes.json();
      const plantData = await plantRes.json();

      setYields(yieldData);
      setPlants(plantData);

      if (plantData.length > 0) {
        setForm((prev) => ({
          ...prev,
          plantId: plantData[0].id.toString(),
        }));
      }

    } catch (err) {

      console.error(err);

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {
    fetchData();
  }, []);

  // ================= CREATE YIELD =================

  const saveYield = async () => {

    if (!form.plantId || !form.expectedYield || !form.expectedHarvest)
      return alert("All fields are required");

    try {

      setSaving(true);

      const res = await fetch("/api/yield", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          plantId: Number(form.plantId),
          expectedYield: Number(form.expectedYield),
          expectedHarvest: new Date(form.expectedHarvest),
        }),
      });

      if (!res.ok) {

        const err = await res.json();
        return alert(err.error || "Failed to create yield");

      }

      const newYield = await res.json();

      // safer state update
      setYields((prev) => [newYield, ...prev]);

      setForm({
        plantId: form.plantId,
        expectedYield: "",
        expectedHarvest: "",
      });

      setShowForm(false);

      alert("Yield prediction added successfully!");

    } catch (err) {

      console.error(err);
      alert("Something went wrong");

    } finally {

      setSaving(false);

    }

  };

  // ================= LOADING =================

  if (loading) {
    return (
      <p className="p-6 text-center">
        Loading...
      </p>
    );
  }

  return (

    <div className="p-6 max-w-7xl mx-auto">

      <h1 className="text-2xl font-bold mb-4 text-center">
        Your Yield Predictions
      </h1>

      {/* ===== BUTTON ===== */}

      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-4 bg-blue-600 text-white px-4 py-2 rounded"
      >
        {showForm ? "Close Form" : "Add New Yield"}
      </button>

      {/* ===== FORM ===== */}

      {showForm && (

        <div className="mb-6 border p-4 rounded bg-gray-100">

          <h2 className="font-semibold mb-2">
            New Yield Prediction
          </h2>

          <select
            value={form.plantId}
            onChange={(e) =>
              setForm({ ...form, plantId: e.target.value })
            }
            className="border p-2 rounded w-full mb-2"
          >

            {plants.length === 0 ? (

              <option value="">
                No plants available
              </option>

            ) : (

              plants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))

            )}

          </select>

          <input
            type="number"
            placeholder="Expected Yield (kg)"
            value={form.expectedYield}
            onChange={(e) =>
              setForm({ ...form, expectedYield: e.target.value })
            }
            className="border p-2 rounded w-full mb-2"
          />

          <input
            type="date"
            value={form.expectedHarvest}
            onChange={(e) =>
              setForm({ ...form, expectedHarvest: e.target.value })
            }
            className="border p-2 rounded w-full mb-2"
          />

          <button
            onClick={saveYield}
            disabled={saving}
            className="bg-green-600 text-white px-4 py-2 rounded w-full"
          >
            {saving ? "Saving..." : "Save Yield"}
          </button>

        </div>

      )}

      {/* ===== TABLE ===== */}

      {yields.length === 0 ? (

        <p className="text-center text-gray-500">
          No yield predictions yet.
        </p>

      ) : (

        <table className="w-full border shadow rounded-xl overflow-hidden">

          <thead className="bg-gray-100">

            <tr>
              <th className="border px-4 py-2">Plant</th>
              <th className="border px-4 py-2">Expected Yield (kg)</th>
              <th className="border px-4 py-2">Expected Harvest</th>
              <th className="border px-4 py-2">Created At</th>
            </tr>

          </thead>

          <tbody>

            {yields.map((y) => (

              <tr key={y.id} className="hover:bg-gray-50">

                <td className="border px-4 py-2">
                  {y.plant.name}
                </td>

                <td className="border px-4 py-2">
                  {y.expectedYield}
                </td>

                <td className="border px-4 py-2">
                  {new Date(y.expectedHarvest).toLocaleDateString()}
                </td>

                <td className="border px-4 py-2">
                  {new Date(y.createdAt).toLocaleString()}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      )}

    </div>

  );

}