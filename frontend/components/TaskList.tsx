import { STATUSES, Status, Task } from "@/lib/types";

const STATUS_STYLE: Record<Status, string> = {
  todo: "bg-gray-100 text-gray-700",
  in_progress: "bg-amber-100 text-amber-800",
  done: "bg-green-100 text-green-800",
};

type Props = {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: Status) => void;
};

function formatDate(value: string | null) {
  if (!value) return "-";
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export default function TaskList({ tasks, onEdit, onDelete, onStatusChange }: Props) {
  if (tasks.length === 0) {
    return <p className="rounded-lg bg-white p-6 text-center text-gray-500 shadow">Belum ada task.</p>;
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <li key={task.id} className="space-y-2 rounded-lg bg-white p-4 shadow">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className={`font-medium ${task.status === "done" ? "text-gray-400 line-through" : ""}`}>{task.title}</h3>
            <select
              aria-label={`Status ${task.title}`}
              className={`rounded px-2 py-1 text-xs font-medium ${STATUS_STYLE[task.status]}`}
              value={task.status}
              onChange={(e) => onStatusChange(task, e.target.value as Status)}
            >
              {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
            </select>
          </div>
          {task.description && <p className="text-sm text-gray-600">{task.description}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-gray-500">
            <span>Deadline: {formatDate(task.deadline)} · Assignee: {task.assignee?.name ?? "-"}</span>
            <span className="flex gap-3">
              <button className="text-blue-600 hover:underline" onClick={() => onEdit(task)}>Edit</button>
              <button className="text-red-600 hover:underline" onClick={() => onDelete(task)}>Hapus</button>
            </span>
          </div>
        </li>
      ))}
    </ul>
  );
}
