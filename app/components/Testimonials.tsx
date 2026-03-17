"use client";

import { useEffect, useState } from "react";
import { FeedbackCard } from "./FeedbackCard";

type Feedback = {
  id: number;
  message: string;
  rating: number | null;
  user: {
    id: number;
    name: string;
    profile?: { avatarUrl?: string | null };
  } | null;
};

const DEFAULT_AVATAR = "/uploads/userprofile.png";

export default function Testimonials() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleIds, setVisibleIds] = useState<number[]>([]); // For animation

  // ---------------- FETCH FEEDBACK ----------------
  const fetchFeedbacks = async () => {
    setLoading(true);

    // reset animation ids before loading new feedback
    setVisibleIds([]);

    try {
      const res = await fetch("/api/admin/feedback");
      if (!res.ok) throw new Error("Failed to fetch feedbacks");
      const data: Feedback[] = await res.json();

      // show only 3 feedbacks on homepage
      const limitedData = data.slice(0, 3);

      setFeedbacks(limitedData);

      // Staggered fade-in animation
      limitedData.forEach((f, index) => {
        setTimeout(() => {
          setVisibleIds((prev) =>
            prev.includes(f.id) ? prev : [...prev, f.id]
          );
        }, index * 150);
      });
    } catch (err) {
      console.error("Error fetching feedbacks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  if (loading) {
    return (
      <section className="py-20 bg-green-50">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-green-700 mb-6">
            Farmers Feedback
          </h2>
          <p>Loading feedbacks...</p>
        </div>
      </section>
    );
  }

  if (feedbacks.length === 0) {
    return (
      <section className="py-20 bg-green-50">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-green-700 mb-6">
            Farmers Feedback
          </h2>
          <p>No feedbacks available yet.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-green-50">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="text-3xl font-bold text-center text-green-700 mb-12">
          Farmers Feedback
        </h2>

        <div className="grid md:grid-cols-3 gap-8">
          {feedbacks.map((f) => (
            <div
              key={f.id}
              className={`transform transition duration-700 ease-out hover:scale-105 hover:shadow-lg ${
                visibleIds.includes(f.id)
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 -translate-y-6"
              }`}
            >
              <FeedbackCard
                user={f.user?.name ?? "Anonymous Farmer"}
                avatar={f.user?.profile?.avatarUrl ?? DEFAULT_AVATAR}
                message={f.message}
                rating={f.rating ?? 0}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}