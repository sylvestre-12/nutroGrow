"use client";

import { useEffect, useState } from "react";

type User = {
  id: number;
  name: string;
  email: string;
  profile?: {
    avatarUrl?: string | null;
  };
};

type Feedback = {
  id: number;
  message: string;
  rating: number | null;
  createdAt: string;
  user: User | null;
};

const DEFAULT_AVATAR = "/uploads/userprofile.png";

export default function AdminFeedbackDashboard() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({ message: "", rating: "" });
  const [editForm, setEditForm] = useState({ message: "", rating: "" });

  // ---------------- FETCH ALL FEEDBACKS ----------------
  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/feedback"); // your API must return feedback with user & profile
      if (!res.ok) throw new Error("Failed to fetch feedbacks");
      const data: Feedback[] = await res.json();
      setFeedbacks(data);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch feedbacks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  // ---------------- ADD FEEDBACK ----------------
  const addFeedback = async () => {
    if (!form.message.trim()) return alert("Message is required");

    try {
      const res = await fetch("/api/admin/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: form.message,
          rating: form.rating === "" ? null : Number(form.rating),
        }),
      });

      if (!res.ok) throw new Error("Failed to add feedback");

      setForm({ message: "", rating: "" });
      fetchFeedbacks();
    } catch (err) {
      console.error(err);
      alert("Failed to add feedback");
    }
  };

  // ---------------- DELETE FEEDBACK ----------------
  const deleteFeedback = async (id: number) => {
    if (!confirm("Are you sure you want to delete this feedback?")) return;
    try {
      const res = await fetch(`/api/admin/feedback/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete feedback");
      setFeedbacks(feedbacks.filter((f) => f.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete feedback");
    }
  };

  // ---------------- EDIT FEEDBACK ----------------
  const startEdit = (f: Feedback) => {
    setEditingId(f.id);
    setEditForm({ message: f.message, rating: f.rating?.toString() ?? "" });
  };

  const saveEdit = async (id: number) => {
    if (!editForm.message.trim()) return alert("Message is required");

    try {
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: editForm.message,
          rating: editForm.rating === "" ? null : Number(editForm.rating),
        }),
      });
      if (!res.ok) throw new Error("Failed to update feedback");
      fetchFeedbacks();
      setEditingId(null);
    } catch (err) {
      console.error(err);
      alert("Failed to update feedback");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard - Member Feedback</h1>

      {/* Add Feedback Form */}
      <div className="border p-4 rounded mb-6 bg-white shadow">
        <h2 className="font-semibold mb-3">Add New Feedback</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
          <input
            placeholder="Message"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="border px-3 py-2 rounded w-full"
          />
          <input
            type="number"
            placeholder="Rating (0-5)"
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
            className="border px-3 py-2 rounded w-full"
          />
        </div>
        <button
          onClick={addFeedback}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Save Feedback
        </button>
      </div>

      {/* Feedback Table */}
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 shadow">
          <thead className="bg-gray-100 text-gray-700 sticky top-0 z-10">
            <tr>
              <th className="border px-4 py-2">Picture</th>
              <th className="border px-4 py-2">User Name</th>
              <th className="border px-4 py-2">Email</th>
              <th className="border px-4 py-2">Message</th>
              <th className="border px-4 py-2">Rating</th>
              <th className="border px-4 py-2 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-4">
                  Loading...
                </td>
              </tr>
            ) : feedbacks.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-4">
                  No feedbacks available.
                </td>
              </tr>
            ) : (
              feedbacks.map((f) => (
                <tr key={f.id} className="border-t hover:bg-gray-50">
                  <td className="border px-3 py-2 text-center">
                    <img
                      src={f.user?.profile?.avatarUrl || DEFAULT_AVATAR}
                      className="w-10 h-10 rounded-full mx-auto"
                    />
                  </td>
                  <td className="border px-3 py-2">{f.user?.name || "-"}</td>
                  <td className="border px-3 py-2">{f.user?.email || "-"}</td>
                  <td className="border px-3 py-2">{f.message}</td>
                  <td className="border px-3 py-2 text-center">{f.rating ?? "-"}</td>
                  <td className="border px-3 py-2 text-center space-x-1">
                    {editingId === f.id ? (
                      <>
                        <input
                          type="text"
                          value={editForm.message}
                          onChange={(e) => setEditForm({ ...editForm, message: e.target.value })}
                          className="border px-2 py-1 rounded w-32"
                        />
                        <input
                          type="number"
                          value={editForm.rating}
                          onChange={(e) => setEditForm({ ...editForm, rating: e.target.value })}
                          className="border px-2 py-1 rounded w-16"
                        />
                        <button
                          onClick={() => saveEdit(f.id)}
                          className="bg-green-600 text-white px-2 py-1 rounded"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="bg-gray-500 text-white px-2 py-1 rounded"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => startEdit(f)}
                          className="bg-yellow-500 text-white px-2 py-1 rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteFeedback(f.id)}
                          className="bg-red-500 text-white px-2 py-1 rounded"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}