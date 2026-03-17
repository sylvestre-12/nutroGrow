"use client";

import { useEffect, useState } from "react";

interface Feedback {
  id: number;
  message: string;
  rating: number | null;
  createdAt: string;
}

export default function MemberFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // ================= FETCH =================
  const fetchFeedbacks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/feedback");
      if (!res.ok) throw new Error("Failed to fetch feedbacks");
      const data = await res.json();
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

  // ================= CREATE =================
  const handleSubmit = async () => {
    if (!message.trim()) return alert("Message required");

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, rating }),
      });

      if (!res.ok) throw new Error("Failed to submit feedback");

      // Clear form
      setMessage("");
      setRating(null);

      // Refresh list
      await fetchFeedbacks();
    } catch (err) {
      console.error(err);
      alert("Failed to submit feedback");
    }
  };

  // ================= DELETE =================
  const handleDelete = async (id: number) => {
    if (!confirm("Delete this feedback?")) return;

    try {
      const res = await fetch(`/api/feedback/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete feedback");

      // Refresh list
      await fetchFeedbacks();
    } catch (err) {
      console.error(err);
      alert("Failed to delete feedback");
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">My Feedback</h1>

      {/* Form */}
      <div className="bg-white shadow p-4 rounded mb-6">
        <textarea
          placeholder="Write your feedback..."
          className="w-full border p-2 rounded mb-3"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />

        <input
          type="number"
          placeholder="Rating (1-5)"
          min={1}
          max={5}
          className="border p-2 rounded mb-3 w-full"
          value={rating ?? ""}
          onChange={(e) => setRating(Number(e.target.value))}
        />

        <button
          onClick={handleSubmit}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Submit Feedback
        </button>
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          <p className="text-center">Loading feedbacks...</p>
        ) : feedbacks.length === 0 ? (
          <p className="text-center">No feedbacks available.</p>
        ) : (
          feedbacks.map((fb) => (
            <div
              key={fb.id}
              className="bg-gray-50 border p-4 rounded flex justify-between items-start"
            >
              <div>
                <p className="font-medium">{fb.message}</p>
                <p className="text-sm text-gray-500">Rating: {fb.rating ?? "N/A"}</p>
              </div>
              <button
                onClick={() => handleDelete(fb.id)}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
