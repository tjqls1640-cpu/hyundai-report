export type TaskStatus = "todo" | "in_progress" | "done" | "backlog";
export type TaskPriority = "High" | "Medium" | "Low";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  deadline?: string;
  memo?: string;
  order: number;
}

export interface Suggestion {
  title: string;
  reason: string;
  added?: boolean;
}

export interface Project {
  id: string;
  title: string;
  targetDate: string; // YYYY-MM-DD
  tasks: Task[];
  suggestions: Suggestion[];
  createdAt: string;
  originalPrompt?: string;
}
