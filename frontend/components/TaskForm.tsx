"use client";

import { FormEvent, useEffect, useState } from "react";
import { CloseIcon } from "./icons";
import { STATUSES, Status, Task, TaskInput, User } from "@/lib/types";

type Props = {
  task: Task | null;
  users: User[];
  onSubmit: (input: TaskInput) => Promise<void>;
  onClose: () => void;
};

export default function TaskForm({ task, users, onSubmit, onClose }: Props) {
  const [form, setForm] = useState<TaskInput>({
    title: task?.title ?? "",
    description: task?.description ?? "",
    status: task?.status ?? "todo",
    deadline: task?.deadline ?? null,
    assignee_id: task?.assignee_id ?? null,
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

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
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-form-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-surface shadow-2xl sm:max-w-lg sm:rounded-2xl"
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 id="task-form-title" className="text-lg font-bold">{task ? "Edit task" : "Tambah task"}</h2>
          <button type="button" className="icon-btn -mr-2" aria-label="Tutup" onClick={onClose}><CloseIcon className="size-5" /></button>
        </div>

        <div className="space-y-4 px-6 py-5">
          <div>
            <label htmlFor="title" className="label">Judul</label>
            <input id="title" autoFocus className="input" placeholder="Contoh: Membuat halaman login" value={form.title} onChange={(e) => update("title", e.target.value)} required />
          </div>
          <div>
            <label htmlFor="description" className="label">Deskripsi</label>
            <textarea id="description" rows={3} className="input resize-none" placeholder="Detail pekerjaan" value={form.description} onChange={(e) => update("description", e.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="status" className="label">Status</label>
              <select id="status" className="input" value={form.status} onChange={(e) => update("status", e.target.value as Status)}>
                {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="deadline" className="label">Deadline</label>
              <input id="deadline" type="date" className="input" value={form.deadline ?? ""} onChange={(e) => update("deadline", e.target.value || null)} />
            </div>
          </div>
          <div>
            <label htmlFor="assignee" className="label">Assignee</label>
            <select id="assignee" className="input" value={form.assignee_id ?? ""} onChange={(e) => update("assignee_id", e.target.value ? Number(e.target.value) : null)}>
              <option value="">Belum ditentukan</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          {error && <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{error}</p>}
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <button type="button" className="btn-ghost" onClick={onClose}>Batal</button>
          <button className="btn-primary" disabled={saving}>{saving ? "Menyimpan..." : task ? "Simpan perubahan" : "Tambah task"}</button>
        </div>
      </form>
    </div>
  );
}
