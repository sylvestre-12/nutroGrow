"use client";

import { useEffect, useState } from "react";

interface Sms {
  id: number;
  message: string;
  sentAt: string;
  senderEmail: string;
  receiverEmail: string;
}

export default function MemberSmsPage() {
  const [smsList, setSmsList] = useState<Sms[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyMessage, setReplyMessage] = useState("");
  const [sending, setSending] = useState(false);

  // ================= SAFE JSON PARSER =================
  async function safeJson(res: Response) {
    try {
      return await res.json();
    } catch {
      return {};
    }
  }

  // ================= FETCH SMS =================
  async function fetchSms() {
    try {
      const res = await fetch("/api/sms");

      const data = await safeJson(res);

      if (!res.ok) {
        console.error(data.error || "Failed to fetch messages");
        return;
      }

      setSmsList(data.sms || []);
    } catch (err) {
      console.error("Failed to fetch SMS:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSms();
  }, []);

  // ================= SEND MESSAGE TO ADMIN =================
  async function sendToAdmin() {
    if (!replyMessage.trim()) {
      alert("Type a message before sending");
      return;
    }

    try {
      setSending(true);

      const res = await fetch("/api/sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: replyMessage,
          receiverEmail: "admin@system.com",
        }),
      });

      const data = await safeJson(res);

      if (!res.ok) {
        alert(data.error || "Failed to send message");
        return;
      }

      alert("Message sent to admin successfully!");
      setReplyMessage("");

      // Refresh inbox
      await fetchSms();
    } catch (err) {
      console.error("Failed to send message:", err);
      alert("Something went wrong");
    } finally {
      setSending(false);
    }
  }

  // ================= UI =================
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 p-6">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">
        📩 My SMS Dashboard
      </h1>

      <div className="grid md:grid-cols-2 gap-6">
        {/* ================= INBOX ================= */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Messages
          </h2>

          {smsList.length === 0 && (
            <p className="text-gray-500">No messages yet.</p>
          )}

          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {smsList.map((sms) => (
              <div
                key={sms.id}
                className="p-4 rounded-xl bg-gray-100 dark:bg-gray-700"
              >
                <p className="text-gray-800 dark:text-white">
                  {sms.message}
                </p>

                <p className="text-xs text-gray-500 mt-1">
                  From: <strong>{sms.senderEmail}</strong>
                </p>

                <p className="text-xs text-gray-500">
                  To: <strong>{sms.receiverEmail}</strong>
                </p>

                <p className="text-xs text-gray-500">
                  {new Date(sms.sentAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ================= SEND MESSAGE ================= */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 flex flex-col">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Send Message to Admin
          </h2>

          <textarea
            value={replyMessage}
            onChange={(e) => setReplyMessage(e.target.value)}
            placeholder="Type your message to admin..."
            className="w-full h-40 p-3 border rounded-xl dark:bg-gray-700 dark:text-white mb-4"
          />

          <button
            onClick={sendToAdmin}
            disabled={sending}
            className="bg-green-500 hover:bg-green-600 text-white py-3 rounded-xl font-semibold transition disabled:opacity-50"
          >
            {sending ? "Sending..." : "Send to Admin"}
          </button>
        </div>
      </div>
    </div>
  );
}
