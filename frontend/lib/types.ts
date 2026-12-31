export type Status = "todo" | "in_progress" | "done";

export const STATUSES: { value: Status; label: string }[] = [
  { value: "todo", label: "Todo" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

export type User = { id: number; name: string; email: string };

export type Task = {
  id: number;
  title: string;
  description: string;
  status: Status;
  deadline: string | null;
  assignee_id: number | null;
  assignee: User | null;
  created_at: string;
};

export type TaskInput = Pick<Task, "title" | "description" | "status" | "deadline" | "assignee_id">;
