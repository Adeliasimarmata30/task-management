"use client";

import { FormEvent, useState } from "react";
import { api } from "@/lib/api";

const EXAMPLES = [
  "Tampilkan semua task yang statusnya belum selesai.",
  "Berapa jumlah task yang sudah selesai?",
  "Tugas apa saja yang deadlinenya hari ini?",
];

type Message = { role: "user" | "ai"; text: string };

export default function ChatBox() {
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);

  async function send(text: string) {
    setMessage("");
    setHistory((h) => [...h, { role: "user", text }]);
    setLoading(true);
    try {
      const res = await api<{ reply: string }>("/chat", { method: "POST", body: JSON.stringify({ message: text }) });
      setHistory((h) => [...h, { role: "ai", text: res.reply }]);
    } catch (err) {
      setHistory((h) => [...h, { role: "ai", text: `Error: ${(err as Error).message}` }]);
    } finally {
      setLoading(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (message.trim()) send(message.trim());
  }

  return (
    <section className="space-y-3 rounded-lg bg-white p-4 shadow">
      <h2 className="font-semibold">AI Chatbot</h2>
      {history.length === 0 && (
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((q) => (
            <button key={q} className="rounded-full border px-3 py-1 text-xs hover:bg-gray-50" onClick={() => send(q)}>{q}</button>
          ))}
        </div>
      )}
      <div className="max-h-80 space-y-2 overflow-y-auto">
        {history.map((m, i) => (
          <p key={i} className={`whitespace-pre-wrap rounded p-2 text-sm ${m.role === "user" ? "ml-8 bg-blue-50" : "mr-8 bg-gray-100"}`}>{m.text}</p>
        ))}
        {loading && <p className="text-sm text-gray-500">Menjawab...</p>}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <input aria-label="Pertanyaan" className="input" placeholder="Tanya soal task..." value={message} onChange={(e) => setMessage(e.target.value)} />
        <button className="btn-primary" disabled={loading}>Kirim</button>
      </form>
    </section>
  );
}
