"use client";

import { FormEvent, useState } from "react";
import { STATUSES, Status, Task, TaskInput, User } from "@/lib/types";

type Props = {
  task: Task | null;
  users: User[];
  onSubmit: (input: TaskInput) => Promise<void>;
  onCancel: () => void;
};

export default function TaskForm({ task, users, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState<TaskInput>({
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? "todo",
    deadline: task?.deadline ?? null,
    assignee_id: task?.assignee_id ?? null,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof TaskInput>(key: K, value: TaskInput[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg bg-white p-4 shadow">
      <h2 className="font-semibold">{task ? "Edit Task" : "Tambah Task"}</h2>
      <div className="space-y-1">
        <label htmlFor="title" className="text-sm font-medium">Judul</label>
        <input id="title" className="input" value={form.title} onChange={(e) => update("title", e.target.value)} required />
      </div>
      <div className="space-y-1">
        <label htmlFor="description" className="text-sm font-medium">Deskripsi</label>
        <textarea id="description" rows={3} className="input" value={form.description} onChange={(e) => update("description", e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor="status" className="text-sm font-medium">Status</label>
          <select id="status" className="input" value={form.status} onChange={(e) => update("status", e.target.value as Status)}>
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="deadline" className="text-sm font-medium">Deadline</label>
          <input id="deadline" type="date" className="input" value={form.deadline ?? ""} onChange={(e) => update("deadline", e.target.value || null)} />
        </div>
        <div className="space-y-1">
          <label htmlFor="assignee" className="text-sm font-medium">Assignee</label>
          <select id="assignee" className="input" value={form.assignee_id ?? ""} onChange={(e) => update("assignee_id", e.target.value ? Number(e.target.value) : null)}>
            <option value="">Belum ditentukan</option>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button className="btn-primary" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</button>
        <button type="button" className="btn-secondary" onClick={onCancel}>Batal</button>
      </div>
    </form>
  );
}
