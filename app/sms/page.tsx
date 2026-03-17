"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface SMS {
  id: number;
  message: string;
  sentAt: string;
  sender: { id: number; email: string };
  receiver: { id: number; email: string };
}

export default function AdminSMSPage() {
  const [messages, setMessages] = useState<SMS[]>([]);
  const [loading, setLoading] = useState(false);

  // ================= FETCH MESSAGES =================
  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/sms");
      setMessages(res.sms);
    } catch (err) {
      console.error(err);
      alert("Failed to fetch messages");
    } finally {
      setLoading(false);
    }
  };

  // ================= SEND MESSAGE =================
  const sendSMS = async (receiverId: number) => {
    const message = prompt("Enter your message:");
    if (!message) return;

    try {
      await apiFetch("/api/sms", "POST", { message, receiverId });
      alert("SMS sent successfully");
      fetchMessages(); // refresh inbox
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Failed to send SMS");
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-center">Admin SMS Inbox</h1>

      {loading ? (
        <p>Loading messages...</p>
      ) : messages.length === 0 ? (
        <p>No messages found.</p>
      ) : (
        <table className="w-full border shadow">
          <thead className="bg-gray-100">
            <tr>
              <th className="border px-4 py-2">Sender</th>
              <th className="border px-4 py-2">Receiver</th>
              <th className="border px-4 py-2">Message</th>
              <th className="border px-4 py-2">Sent At</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="border px-4 py-2">{m.sender.email}</td>
                <td className="border px-4 py-2">{m.receiver.email}</td>
                <td className="border px-4 py-2">{m.message}</td>
                <td className="border px-4 py-2">
                  {new Date(m.sentAt).toLocaleString()}
                </td>
                <td className="border px-4 py-2">
                  <button
                    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg"
                    onClick={() => sendSMS(m.sender.id)} // reply to sender
                  >
                    Reply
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