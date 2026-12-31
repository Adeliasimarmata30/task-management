import { Task } from "./types";

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDate(value: string | null) {
  if (!value) return "Tanpa deadline";
  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

export function deadlineState(task: Task): "overdue" | "today" | null {
  if (!task.deadline || task.status === "done") return null;
  const today = todayISO();
  if (task.deadline < today) return "overdue";
  if (task.deadline === today) return "today";
  return null;
}

export function initials(name: string) {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}
