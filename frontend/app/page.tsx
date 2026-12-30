"use client";

import { FormEvent, useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { api, Task } from "@/lib/api";

function subscribeToken(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("token-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("token-change", callback);
  };
}

const input = "w-full rounded border border-gray-300 px-3 py-2";
const button = "rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50";

export default function Home() {
  const token = useSyncExternalStore(subscribeToken, () => localStorage.getItem("token"), () => null);

  const saveToken = useCallback((value: string | null) => {
    if (value) localStorage.setItem("token", value);
    else localStorage.removeItem("token");
    window.dispatchEvent(new Event("token-change"));
  }, []);
  const logout = useCallback(() => saveToken(null), [saveToken]);

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-4 sm:p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Task Manager</h1>
        {token && (
          <button className="text-sm text-gray-600 underline" onClick={logout}>
            Logout
          </button>
        )}
      </header>
      {token ? <Dashboard token={token} onAuthError={logout} /> : <AuthForm onLogin={saveToken} />}
    </main>
  );
}

function AuthForm({ onLogin }: { onLogin: (token: string) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const res = await api<{ access_token: string }>(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      onLogin(res.access_token);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded bg-white p-6 shadow">
      <h2 className="text-lg font-semibold">{mode === "login" ? "Login" : "Daftar"}</h2>
      <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      <input className={input} type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className={button}>{mode === "login" ? "Login" : "Daftar"}</button>
      <button type="button" className="ml-3 text-sm underline" onClick={() => setMode(mode === "login" ? "register" : "login")}>
        {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Login"}
      </button>
    </form>
  );
}

function Dashboard({ token, onAuthError }: { token: string; onAuthError: () => void }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");

  const load = useCallback(() => {
    api<Task[]>("/tasks", {}, token).then(setTasks).catch(onAuthError);
  }, [token, onAuthError]);

  useEffect(load, [load]);

  async function addTask(e: FormEvent) {
    e.preventDefault();
    await api("/tasks", { method: "POST", body: JSON.stringify({ title }) }, token);
    setTitle("");
    load();
  }

  async function toggle(task: Task) {
    await api(`/tasks/${task.id}`, { method: "PATCH", body: JSON.stringify({ done: !task.done }) }, token);
    load();
  }

  async function remove(id: number) {
    await api(`/tasks/${id}`, { method: "DELETE" }, token);
    load();
  }

  return (
    <>
      <section className="space-y-3 rounded bg-white p-6 shadow">
        <h2 className="text-lg font-semibold">Daftar Task</h2>
        <form onSubmit={addTask} className="flex gap-2">
          <input className={input} placeholder="Task baru..." value={title} onChange={(e) => setTitle(e.target.value)} required />
          <button className={button}>Tambah</button>
        </form>
        <ul className="divide-y">
          {tasks.map((t) => (
            <li key={t.id} className="flex items-center gap-3 py-2">
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} aria-label={`Tandai ${t.title}`} />
              <span className={`flex-1 ${t.done ? "text-gray-400 line-through" : ""}`}>{t.title}</span>
              <button className="text-sm text-red-600" onClick={() => remove(t.id)}>
                Hapus
              </button>
            </li>
          ))}
          {tasks.length === 0 && <li className="py-2 text-gray-500">Belum ada task.</li>}
        </ul>
      </section>
      <Chat token={token} />
    </>
  );
}

function Chat({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState<{ role: "user" | "ai"; text: string }[]>([]);
  const [loading, setLoading] = useState(false);

  async function send(e: FormEvent) {
    e.preventDefault();
    const text = message;
    setMessage("");
    setHistory((h) => [...h, { role: "user", text }]);
    setLoading(true);
    try {
      const res = await api<{ reply: string }>("/chat", { method: "POST", body: JSON.stringify({ message: text }) }, token);
      setHistory((h) => [...h, { role: "ai", text: res.reply }]);
    } catch (err) {
      setHistory((h) => [...h, { role: "ai", text: `Error: ${(err as Error).message}` }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="space-y-3 rounded bg-white p-6 shadow">
      <h2 className="text-lg font-semibold">AI Chatbot</h2>
      <div className="max-h-80 space-y-2 overflow-y-auto">
        {history.map((m, i) => (
          <p key={i} className={`whitespace-pre-wrap rounded p-2 ${m.role === "user" ? "bg-blue-50" : "bg-gray-100"}`}>
            {m.text}
          </p>
        ))}
        {loading && <p className="text-sm text-gray-500">AI sedang mengetik...</p>}
      </div>
      <form onSubmit={send} className="flex gap-2">
        <input className={input} placeholder="Tanya soal task kamu..." value={message} onChange={(e) => setMessage(e.target.value)} required />
        <button className={button} disabled={loading}>
          Kirim
        </button>
      </form>
    </section>
  );
}
