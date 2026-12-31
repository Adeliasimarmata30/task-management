"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ChatBox from "@/components/ChatBox";
import { CheckIcon, PlusIcon, SearchIcon } from "@/components/icons";
import TaskForm from "@/components/TaskForm";
import TaskList from "@/components/TaskList";
import { api } from "@/lib/api";
import { setSession, useMounted, useToken, useUserName } from "@/lib/auth";
import { deadlineState, initials } from "@/lib/format";
import { STATUSES, Status, Task, TaskInput, User } from "@/lib/types";

export default function Home() {
  const router = useRouter();
  const mounted = useMounted();
  const token = useToken();
  const userName = useUserName();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<Status | "all">("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (mounted && !token) router.replace("/login");
  }, [mounted, token, router]);

  const loadTasks = useCallback(() => {
    if (!token) return;
    api<Task[]>("/tasks").then(setTasks).catch((e) => setError(e.message));
  }, [token]);

  useEffect(loadTasks, [loadTasks]);

  useEffect(() => {
    if (token) api<User[]>("/users").then(setUsers).catch((e) => setError(e.message));
  }, [token]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: tasks.length };
    for (const s of STATUSES) c[s.value] = tasks.filter((t) => t.status === s.value).length;
    return c;
  }, [tasks]);

  const dueToday = tasks.filter((t) => deadlineState(t) === "today").length;
  const overdue = tasks.filter((t) => deadlineState(t) === "overdue").length;

  const visible = tasks.filter(
    (t) => (filter === "all" || t.status === filter) && t.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const closeForm = useCallback(() => setFormOpen(false), []);

  function openForm(task: Task | null) {
    setEditing(task);
    setFormOpen(true);
  }

  async function save(input: TaskInput) {
    if (editing) await api(`/tasks/${editing.id}`, { method: "PUT", body: JSON.stringify(input) });
    else await api("/tasks", { method: "POST", body: JSON.stringify(input) });
    setFormOpen(false);
    loadTasks();
  }

  async function remove(task: Task) {
    if (!confirm(`Hapus task "${task.title}"?`)) return;
    await api(`/tasks/${task.id}`, { method: "DELETE" }).catch((e) => setError(e.message));
    loadTasks();
  }

  async function changeStatus(task: Task, status: Status) {
    setTasks((list) => list.map((t) => (t.id === task.id ? { ...t, status } : t)));
    await api(`/tasks/${task.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }).catch((e) => setError(e.message));
    loadTasks();
  }

  if (!mounted || !token) return null;

  const summary = [`${tasks.length} task`, dueToday && `${dueToday} jatuh tempo hari ini`, overdue && `${overdue} terlambat`].filter(Boolean).join(", ");
  const tabs: { value: Status | "all"; label: string }[] = [{ value: "all", label: "Semua" }, ...STATUSES];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <span className="flex items-center gap-2.5 text-[15px] font-bold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-brand text-white"><CheckIcon className="size-5" /></span>
            Task Manager
          </span>
          <div className="flex items-center gap-3">
            {userName && (
              <span className="hidden items-center gap-2 text-sm sm:flex">
                <span className="flex size-8 items-center justify-center rounded-full bg-brand-soft text-xs font-bold text-brand-strong">{initials(userName)}</span>
                {userName}
              </span>
            )}
            <button className="btn-ghost px-3 py-2" onClick={() => setSession(null)}>Keluar</button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl items-start gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-labelledby="tasks-title" className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 id="tasks-title" className="text-2xl font-bold tracking-tight sm:text-[28px]">Daftar task</h1>
              <p className="mt-1 text-sm text-muted">{summary}</p>
            </div>
            <button className="btn-primary" onClick={() => openForm(null)}><PlusIcon className="size-4" />Tambah task</button>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-surface p-1 ring-1 ring-line sm:grid-cols-4" role="group" aria-label="Filter status">
              {tabs.map((tab) => (
                <button
                  key={tab.value}
                  aria-pressed={filter === tab.value}
                  onClick={() => setFilter(tab.value)}
                  className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap transition focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none ${filter === tab.value ? "bg-brand text-white" : "text-muted hover:bg-canvas hover:text-ink"}`}
                >
                  {tab.label}
                  <span className={`min-w-5 rounded-md px-1.5 text-center text-xs ${filter === tab.value ? "bg-white/20" : "bg-canvas"}`}>{counts[tab.value]}</span>
                </button>
              ))}
            </div>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input type="search" aria-label="Cari task" placeholder="Cari judul task" className="input pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          </div>

          {error && <p role="alert" className="rounded-lg bg-danger-soft px-4 py-3 text-sm text-danger">{error}</p>}

          <TaskList
            tasks={visible}
            emptyText={tasks.length ? "Tidak ada task yang cocok dengan filter ini." : "Belum ada task. Klik Tambah task untuk membuat yang pertama."}
            onEdit={openForm}
            onDelete={remove}
            onStatusChange={changeStatus}
          />
        </section>

        <aside className="lg:sticky lg:top-24">
          <ChatBox />
        </aside>
      </main>

      {formOpen && <TaskForm key={editing?.id ?? "new"} task={editing} users={users} onSubmit={save} onClose={closeForm} />}
    </>
  );
}
