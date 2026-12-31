import { CalendarIcon, PencilIcon, TrashIcon } from "./icons";
import StatusSelect from "./StatusSelect";
import { deadlineState, formatDate, initials } from "@/lib/format";
import { Status, Task } from "@/lib/types";

type Props = {
  tasks: Task[];
  emptyText: string;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onStatusChange: (task: Task, status: Status) => void;
};

const DEADLINE_BADGE = {
  overdue: { text: "Terlambat", style: "bg-danger-soft text-danger" },
  today: { text: "Hari ini", style: "bg-progress-soft text-progress" },
};

export default function TaskList({ tasks, emptyText, onEdit, onDelete, onStatusChange }: Props) {
  if (tasks.length === 0) {
    return <p className="rounded-2xl border border-dashed border-line bg-surface px-6 py-12 text-center text-sm text-muted">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
      {tasks.map((task) => {
        const state = deadlineState(task);
        const done = task.status === "done";
        return (
          <li key={task.id} className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-start sm:gap-6">
            <div className="min-w-0 flex-1">
              <h3 className={`text-[15px] leading-snug font-semibold ${done ? "text-muted line-through decoration-muted/50" : "text-ink"}`}>{task.title}</h3>
              {task.description && <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{task.description}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarIcon className="size-4 shrink-0" />
                  {formatDate(task.deadline)}
                  {state && <span className={`rounded-md px-1.5 py-0.5 text-xs font-semibold ${DEADLINE_BADGE[state].style}`}>{DEADLINE_BADGE[state].text}</span>}
                </span>
                <span className="inline-flex items-center gap-2">
                  {task.assignee ? (
                    <>
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-brand-soft text-[11px] font-bold text-brand-strong">{initials(task.assignee.name)}</span>
                      <span className="text-ink">{task.assignee.name}</span>
                    </>
                  ) : (
                    <span>Belum ada assignee</span>
                  )}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
              <StatusSelect value={task.status} label={`Status ${task.title}`} onChange={(s) => onStatusChange(task, s)} />
              <div className="flex gap-1">
                <button className="icon-btn" aria-label={`Edit ${task.title}`} onClick={() => onEdit(task)}><PencilIcon /></button>
                <button className="icon-btn hover:bg-danger-soft hover:text-danger" aria-label={`Hapus ${task.title}`} onClick={() => onDelete(task)}><TrashIcon /></button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
