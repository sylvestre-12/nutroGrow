"use client";

import { useEffect, useState } from "react";

interface Record {
  id: number;
  healthStatus: string;
  costSavings: number;
  createdAt: string;
}

interface Plant {
  id: number;
  name: string;
  historyRecords: Record[];
}

const healthOptions = [
  "Good",
  "Needs Water",
  "Disease Risk",
  "Nutrient Deficiency",
  "Overwatered",
];

export default function MemberHistoricalRecords() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [selectedPlantId, setSelectedPlantId] = useState<number | null>(null);
  const [healthStatus, setHealthStatus] = useState("Good");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const res = await fetch("/api/member/historical-records");
    const data = await res.json();
    setPlants(data.plants || []);
    if (data.plants?.length > 0) {
      setSelectedPlantId(data.plants[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addRecord = async () => {
    if (!selectedPlantId) return;

    await fetch("/api/member/historical-records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plantId: selectedPlantId, healthStatus }),
    });

    setHealthStatus("Good");
    fetchData();
  };

  const updateRecord = async () => {
    if (!editingId) return;

    await fetch(`/api/member/historical-records/${editingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ healthStatus }),
    });

    setEditingId(null);
    setHealthStatus("Good");
    fetchData();
  };

  const deleteRecord = async (id: number) => {
    await fetch(`/api/member/historical-records/${id}`, {
      method: "DELETE",
    });
    fetchData();
  };

  if (loading) return <p>Loading...</p>;

  const selectedPlant = plants.find(p => p.id === selectedPlantId);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-green-700">
        My Plant Health Records
      </h1>

      {/* Plant Combo Box */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">
          Select Plant
        </label>
        <select
          value={selectedPlantId ?? ""}
          onChange={(e) => setSelectedPlantId(Number(e.target.value))}
          className="border p-2 rounded w-full"
        >
          {plants.map((plant) => (
            <option key={plant.id} value={plant.id}>
              {plant.name}
            </option>
          ))}
        </select>
      </div>

      {/* Health Dropdown */}
      <div className="mb-4">
        <label className="block font-semibold mb-1">
          Health Status
        </label>
        <select
          value={healthStatus}
          onChange={(e) => setHealthStatus(e.target.value)}
          className="border p-2 rounded w-full"
        >
          {healthOptions.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </div>

      {/* Add / Update Button */}
      <div className="mb-6">
        {editingId ? (
          <button
            onClick={updateRecord}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Update Record
          </button>
        ) : (
          <button
            onClick={addRecord}
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            Add Record
          </button>
        )}
      </div>

      {/* Records Table */}
      {selectedPlant && (
        <table className="w-full border">
          <thead>
            <tr>
              <th className="border px-2 py-2">Health</th>
              <th className="border px-2 py-2">Cost Saving</th>
              <th className="border px-2 py-2">Date</th>
              <th className="border px-2 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {selectedPlant.historyRecords.map((r) => (
              <tr key={r.id}>
                <td className="border px-2 py-2">{r.healthStatus}</td>
                <td className="border px-2 py-2">${r.costSavings}</td>
                <td className="border px-2 py-2">
                  {new Date(r.createdAt).toLocaleDateString()}
                </td>
                <td className="border px-2 py-2 space-x-2">
                  <button
                    onClick={() => {
                      setEditingId(r.id);
                      setHealthStatus(r.healthStatus);
                    }}
                    className="bg-yellow-500 text-white px-2 py-1 rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => deleteRecord(r.id)}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
            {selectedPlant.historyRecords.length === 0 && (
              <tr>
                <td colSpan={4} className="text-center p-4">
                  No records yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}