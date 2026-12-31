"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ChatBox from "@/components/ChatBox";
import TaskForm from "@/components/TaskForm";
import TaskList from "@/components/TaskList";
import { api } from "@/lib/api";
import { setToken, useMounted, useToken } from "@/lib/auth";
import { STATUSES, Status, Task, TaskInput, User } from "@/lib/types";

export default function Home() {
  const router = useRouter();
  const mounted = useMounted();
  const token = useToken();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<Status | "">("");
  const [editing, setEditing] = useState<Task | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (mounted && !token) router.replace("/login");
  }, [mounted, token, router]);

  const loadTasks = useCallback(() => {
    if (!token) return;
    api<Task[]>(`/tasks${filter ? `?status=${filter}` : ""}`)
      .then(setTasks)
      .catch((e) => setError(e.message));
  }, [token, filter]);

  useEffect(loadTasks, [loadTasks]);

  useEffect(() => {
    if (token) api<User[]>("/users").then(setUsers).catch((e) => setError(e.message));
  }, [token]);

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
    await api(`/tasks/${task.id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }).catch((e) => setError(e.message));
    loadTasks();
  }

  if (!mounted || !token) return null;

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 sm:p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Task Manager</h1>
        <button className="text-sm text-gray-600 hover:underline" onClick={() => setToken(null)}>Logout</button>
      </header>

      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select aria-label="Filter status" className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value as Status | "")}>
              <option value="">Semua status</option>
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
            {!formOpen && <button className="btn-primary" onClick={() => openForm(null)}>Tambah Task</button>}
          </div>
          {formOpen && (
            <TaskForm key={editing?.id ?? "new"} task={editing} users={users} onSubmit={save} onCancel={() => setFormOpen(false)} />
          )}
          <TaskList tasks={tasks} onEdit={openForm} onDelete={remove} onStatusChange={changeStatus} />
        </section>
        <aside>
          <ChatBox />
        </aside>
      </div>
    </main>
  );
}
