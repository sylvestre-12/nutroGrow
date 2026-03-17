"use client";

import { useEffect, useState } from "react";

interface HistoricalRecord {
  id: number;
  healthStatus: string;
  costSavings: number | null;
  createdAt: string;
}

interface PlantData {
  id: number;
  name: string;
  garden: { name: string; user: { email: string } };
  historyRecords: HistoricalRecord[];
}

const healthOptions = [
  "Good",
  "Needs Water",
  "Disease Risk",
  "Nutrient Deficiency",
  "Overwatered",
];

export default function AdminHistoricalRecords() {
  const [plants, setPlants] = useState<PlantData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingRecordId, setEditingRecordId] = useState<number | null>(null);
  const [newHealthStatus, setNewHealthStatus] = useState("");
  const [mounted, setMounted] = useState(false);

  const fetchPlants = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/historical-records");
      if (!res.ok) throw new Error("Failed to fetch");

      const data = await res.json();
      setPlants(
        (data.plants || []).map((p: PlantData) => ({
          ...p,
          historyRecords: p.historyRecords || [],
        }))
      );
    } catch (err) {
      console.error(err);
      alert("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchPlants();
  }, []);

  if (!mounted) return null;

  const startEditing = (recordId: number, currentStatus: string) => {
    setEditingRecordId(recordId);
    setNewHealthStatus(currentStatus);
  };

  const saveHealthStatus = async (recordId: number) => {
    try {
      const res = await fetch(`/api/historical-records/${recordId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ healthStatus: newHealthStatus }),
      });
      if (!res.ok) throw new Error("Failed to update");
      setEditingRecordId(null);
      setNewHealthStatus("");
      fetchPlants();
    } catch (err) {
      console.error(err);
      alert("Failed to update health status");
    }
  };

  const deleteRecord = async (recordId: number) => {
    if (!confirm("Are you sure you want to delete this record?")) return;
    try {
      const res = await fetch(`/api/historical-records/${recordId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete record");
      fetchPlants();
    } catch (err) {
      console.error(err);
      alert("Failed to delete record");
    }
  };

  const addRecord = async (plantId: number) => {
    const healthStatus = prompt("Enter health status for this plant:", "Good");
    if (!healthStatus) return;

    try {
      const res = await fetch(`/api/historical-records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plantId, healthStatus }),
      });
      if (!res.ok) throw new Error("Failed to add record");
      fetchPlants();
    } catch (err) {
      console.error(err);
      alert("Failed to add historical record");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">
        Admin Dashboard - Plant Health Overview
      </h1>

      {loading ? (
        <p>Loading...</p>
      ) : plants.length === 0 ? (
        <p>No plants available.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border shadow">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2">Owner</th>
                <th className="border px-4 py-2">Garden</th>
                <th className="border px-4 py-2">Plant</th>
                <th className="border px-4 py-2">Health</th>
                <th className="border px-4 py-2">Cost Saving (FRW)</th>
                <th className="border px-4 py-2">Date</th>
                <th className="border px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {plants.map((plant) => {
                const latest = plant.historyRecords[0];

                const formattedDate = latest
                  ? new Date(latest.createdAt).toLocaleDateString()
                  : "-";

                return (
                  <tr key={plant.id} className="hover:bg-gray-50">
                    <td className="border px-4 py-2">{plant.garden.user.email}</td>
                    <td className="border px-4 py-2">{plant.garden.name}</td>
                    <td className="border px-4 py-2">{plant.name}</td>
                    <td className="border px-4 py-2">
                      {latest ? (
                        editingRecordId === latest.id ? (
                          <select
                            className="border px-2 py-1 rounded"
                            value={newHealthStatus}
                            onChange={(e) => setNewHealthStatus(e.target.value)}
                          >
                            {healthOptions.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          latest.healthStatus
                        )
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="border px-4 py-2">{latest?.costSavings ?? "-"}</td>
                    <td className="border px-4 py-2">{formattedDate}</td>
                    <td className="border px-4 py-2 space-x-2">
                      {latest ? (
                        editingRecordId === latest.id ? (
                          <>
                            <button
                              onClick={() => saveHealthStatus(latest.id)}
                              className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded-lg"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingRecordId(null)}
                              className="bg-gray-300 hover:bg-gray-400 text-black px-3 py-1 rounded-lg"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() =>
                                startEditing(latest.id, latest.healthStatus)
                              }
                              className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => deleteRecord(latest.id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg"
                            >
                              Delete
                            </button>
                          </>
                        )
                      ) : (
                        <button
                          onClick={() => addRecord(plant.id)}
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg"
                        >
                          Add Record
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}