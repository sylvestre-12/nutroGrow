"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import Link from "next/link";

interface SMS {
  id: number;
  senderEmail: string;
  receiverEmail: string;
  message: string;
  createdAt: string;
}

interface User {
  id: number;
  email: string;
}

interface Recommendation {
  id: number;
  advice: string;
}

interface Garden {
  id: number;
  name: string;
  user: User;
}

interface Plant {
  id: number;
  name: string;
  type?: string;
  soilHealth?: string;
  growthStage?: string;
  imageUrl?: string; // ✅ ADDED
  garden: Garden;
  recommendations?: Recommendation[];
}

export default function AdminPlantDashboard() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [allGardens, setAllGardens] = useState<Garden[]>([]);
  const [gardens, setGardens] = useState<Garden[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchEmail, setSearchEmail] = useState("");

  const [form, setForm] = useState({
    name: "",
    type: "",
    soilHealth: "",
    growthStage: "",
    gardenId: "",
  });

  const [messages, setMessages] = useState<SMS[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const fetchPlants = async () => {
    setLoading(true);
    try {
      const url = `/api/admin/plants${searchEmail ? `?email=${searchEmail}` : ""}`;
      const plantsData: Plant[] = await apiFetch(url);
      setPlants(plantsData);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch plants");
    } finally {
      setLoading(false);
    }
  };

  const fetchAllGardens = async () => {
    try {
      const gardensData: Garden[] = await apiFetch("/api/gardens");
      setAllGardens(gardensData);
    } catch (err) {
      console.error("Failed to fetch all gardens:", err);
    }
  };

  const fetchMessages = async () => {
    setLoadingMessages(true);
    try {
      const data: SMS[] = await apiFetch("/api/sms");
      setMessages(data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch messages");
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    fetchAllGardens();
    fetchPlants();
    fetchMessages();
  }, []);

  const savePlant = async () => {
    if (!form.name || !form.gardenId) return alert("Plant name and garden are required");

    try {
      const payload = { ...form, gardenId: Number(form.gardenId) };

      if (editingId) {
        await apiFetch(`/api/admin/plants/${editingId}`, "PUT", payload);
        setEditingId(null);
      } else {
        const created = await apiFetch("/api/admin/plants", "POST", payload);
        setPlants([created, ...plants]);
      }

      setForm({ name: "", type: "", soilHealth: "", growthStage: "", gardenId: "" });
      setShowForm(false);
      await fetchPlants();
    } catch (err) {
      console.error(err);
      alert("Failed to save plant");
    }
  };

  const deletePlant = async (id: number) => {
    if (!confirm("Delete this plant?")) return;

    try {
      await apiFetch(`/api/admin/plants/${id}`, "DELETE");
      setPlants(plants.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete plant");
    }
  };

  const startEdit = async (plant: Plant) => {
    setEditingId(plant.id);

    try {
      const gardensData: Garden[] = await apiFetch(`/api/gardens?email=${plant.garden.user.email}`);
      setGardens(gardensData);

      setForm({
        name: plant.name,
        type: plant.type || "",
        soilHealth: plant.soilHealth || "",
        growthStage: plant.growthStage || "",
        gardenId: plant.garden.id.toString(),
      });

      setShowForm(true);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch gardens for this user");
    }
  };

  const resetSearch = () => {
    setSearchEmail("");
    fetchPlants();
  };

  const sendSMS = async (userId: number) => {
    const message = prompt("Enter SMS message to send to this user:");
    if (!message) return;

    try {
      await apiFetch(`/api/sms/${userId}`, "POST", { message });
      alert("SMS sent successfully");
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to send SMS");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">
        Admin Dashboard - Manage Plants
      </h1>

      <div className="mb-4 flex gap-2 items-center">
        <input
          type="text"
          placeholder="Search by owner email"
          value={searchEmail}
          onChange={(e) => setSearchEmail(e.target.value)}
          className="border p-2 rounded w-1/3"
        />
        <button onClick={fetchPlants} className="bg-blue-600 text-white px-4 py-2 rounded">
          Search
        </button>
        <button onClick={resetSearch} className="bg-gray-500 text-white px-4 py-2 rounded">
          Reset
        </button>

        <Link href="/sms">
          <button className="bg-blue-600 text-white px-4 py-2 rounded">
            View SMS Inbox
          </button>
        </Link>

        <Link href="/historicalrecords">
          <button className="bg-blue-600 text-white px-4 py-2 rounded">
            View Historical Records
          </button>
        </Link>
      </div>

      <button
        className="mb-4 bg-blue-600 text-white px-4 py-2 rounded"
        onClick={() => {
          setEditingId(null);
          setShowForm(!showForm);
          setGardens(allGardens);
        }}
      >
        {showForm ? "Close Form" : "Add New Plant"}
      </button>

      {showForm && (
        <div className="mb-6 border p-4 rounded bg-gray-100">
          <h2 className="font-semibold mb-2">
            {editingId ? "Edit Plant" : "Add New Plant"}
          </h2>

          <input
            placeholder="Plant Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          />

          <input
            placeholder="Plant Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          />

          <input
            placeholder="Soil Health"
            value={form.soilHealth}
            onChange={(e) => setForm({ ...form, soilHealth: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          />

          <input
            placeholder="Growth Stage"
            value={form.growthStage}
            onChange={(e) => setForm({ ...form, growthStage: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          />

          <select
            value={form.gardenId}
            onChange={(e) => setForm({ ...form, gardenId: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          >
            <option value="">Select Garden</option>
            {gardens.map((g) => (
              <option key={g.id} value={g.id.toString()}>
                {g.name} ({g.user.email})
              </option>
            ))}
          </select>

          <button
            onClick={savePlant}
            className="bg-green-600 text-white px-4 py-2 rounded w-full"
          >
            {editingId ? "Update Plant" : "Save Plant"}
          </button>
        </div>
      )}

      {loading ? (
        <p>Loading plants...</p>
      ) : plants.length === 0 ? (
        <p>No plants available.</p>
      ) : (
        <table className="w-full border shadow">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2">Picture</th> 
              <th className="border px-4 py-2">Owner Email</th>
              <th className="border px-4 py-2">Garden</th>
              <th className="border px-4 py-2">Plant Name</th>
              <th className="border px-4 py-2">Type</th>
              <th className="border px-4 py-2">Soil Health</th>
              <th className="border px-4 py-2">Growth Stage</th>
              <th className="border px-4 py-2">Recommendations</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            {plants.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="border px-4 py-2">
                  {p.imageUrl ? (
                    <img
                      src={p.imageUrl}
                      alt={p.name}
                      className="w-14 h-14 object-cover rounded"
                    />
                  ) : (
                    "-"
                  )}
                </td>

                <td className="border px-4 py-2">{p.garden.user.email}</td>
                <td className="border px-4 py-2">{p.garden.name}</td>
                <td className="border px-4 py-2">{p.name}</td>
                <td className="border px-4 py-2">{p.type || "-"}</td>
                <td className="border px-4 py-2">{p.soilHealth || "-"}</td>
                <td className="border px-4 py-2">{p.growthStage || "-"}</td>

                <td className="border px-4 py-2 text-sm">
                  {!p.recommendations || p.recommendations.length === 0
                    ? "No advice yet"
                    : p.recommendations.map((r) => (
                        <div key={r.id} className="text-green-700">
                          • {r.advice}
                        </div>
                      ))}
                </td>

                <td className="border px-4 py-2 space-x-2">
                  <button
                    onClick={async () => {
                      try {
                        await apiFetch(`/api/plants/${p.id}/recommendation`, "POST");
                        fetchPlants();
                      } catch (err) {
                        console.error(err);
                        alert("Failed to generate recommendation");
                      }
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg transition"
                  >
                    Generate AI
                  </button>

                  <button
                    onClick={() => startEdit(p)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-lg transition"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => deletePlant(p.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition"
                  >
                    Delete
                  </button>

                  <button
                    onClick={() => sendSMS(p.garden.user.id)}
                    className="bg-blue-500 text-black px-3 py-1 rounded-lg transition"
                  >
                    Send SMS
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