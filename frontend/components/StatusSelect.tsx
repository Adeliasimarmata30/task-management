import { ChevronIcon } from "./icons";
import { STATUSES, Status } from "@/lib/types";

export const STATUS_STYLE: Record<Status, { pill: string; dot: string }> = {
  todo: { pill: "bg-todo-soft text-todo", dot: "bg-todo" },
  in_progress: { pill: "bg-progress-soft text-progress", dot: "bg-progress" },
  done: { pill: "bg-done-soft text-done", dot: "bg-done" },
};

type Props = { value: Status; onChange: (status: Status) => void; label: string };

export default function StatusSelect({ value, onChange, label }: Props) {
  const style = STATUS_STYLE[value];
  return (
    <div className={`relative inline-flex items-center rounded-full ${style.pill}`}>
      <span className={`pointer-events-none absolute left-3 size-2 rounded-full ${style.dot}`} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as Status)}
        className="cursor-pointer appearance-none rounded-full bg-transparent py-1.5 pr-8 pl-7 text-[13px] font-semibold focus-visible:ring-3 focus-visible:ring-brand/30 focus-visible:outline-none"
      >
        {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      <ChevronIcon className="pointer-events-none absolute right-2.5 size-3.5" />
    </div>
  );
}
