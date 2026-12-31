"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { SendIcon } from "./icons";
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
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [history, loading]);

  async function send(text: string) {
    setMessage("");
    setHistory((h) => [...h, { role: "user", text }]);
    setLoading(true);
    try {
      const res = await api<{ reply: string }>("/chat", { method: "POST", body: JSON.stringify({ message: text }) });
      setHistory((h) => [...h, { role: "ai", text: res.reply }]);
    } catch (err) {
      setHistory((h) => [...h, { role: "ai", text: `Gagal mendapat jawaban: ${(err as Error).message}` }]);
    } finally {
      setLoading(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    if (message.trim() && !loading) send(message.trim());
  }

  return (
    <section aria-labelledby="chat-title" className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-line bg-surface lg:h-[calc(100vh-8rem)]">
      <div className="border-b border-line px-5 py-4">
        <h2 id="chat-title" className="text-base font-bold">Asisten AI</h2>
        <p className="mt-0.5 text-[13px] text-muted">Jawaban diambil dari data task saat ini.</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4" aria-live="polite">
        {history.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted">Tanyakan status, deadline, atau assignee task. Coba salah satu:</p>
            {EXAMPLES.map((q) => (
              <button key={q} className="block w-full rounded-xl border border-line px-3.5 py-2.5 text-left text-sm text-ink transition hover:border-brand hover:bg-brand-soft focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none" onClick={() => send(q)}>
                {q}
              </button>
            ))}
          </div>
        )}
        {history.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <p className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${m.role === "user" ? "rounded-br-md bg-brand text-white" : "rounded-bl-md bg-canvas text-ink"}`}>
              {m.text}
            </p>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <p className="rounded-2xl rounded-bl-md bg-canvas px-3.5 py-2.5 text-sm text-muted">Sedang menjawab...</p>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={submit} className="flex gap-2 border-t border-line p-3">
        <input aria-label="Pertanyaan untuk asisten AI" className="input" placeholder="Tulis pertanyaan..." value={message} onChange={(e) => setMessage(e.target.value)} />
        <button className="btn-primary shrink-0 px-3" disabled={loading || !message.trim()} aria-label="Kirim pertanyaan">
          <SendIcon className="size-5" />
        </button>
      </form>
    </section>
  );
}
