"use client";

import { Task, TaskStatus, ProjectMember } from "@/types";
import TaskCard from "./TaskCard";
import { HiOutlinePlus } from "react-icons/hi2";

interface KanbanBoardProps {
  columns: Record<string, Task[]>;
  members: ProjectMember[];
  onTaskClick: (taskId: string) => void;
  onAddTask: (status: TaskStatus) => void;
}

const COLUMN_CONFIG: { status: TaskStatus; label: string; color: string }[] = [
  { status: "BACKLOG", label: "Backlog", color: "bg-gray-400" },
  { status: "TODO", label: "To Do", color: "bg-blue-500" },
  { status: "IN_PROGRESS", label: "In Progress", color: "bg-purple-500" },
  { status: "IN_REVIEW", label: "In Review", color: "bg-amber-500" },
  { status: "DONE", label: "Done", color: "bg-green-500" },
];

export default function KanbanBoard({ columns, onTaskClick, onAddTask }: KanbanBoardProps) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMN_CONFIG.map(({ status, label, color }) => {
        const tasks = columns[status] || [];
        return (
          <div key={status} className="flex-shrink-0 w-72">
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
                  {tasks.length}
                </span>
              </div>
              <button
                onClick={() => onAddTask(status)}
                className="p-1 rounded hover:bg-gray-100 transition-colors"
              >
                <HiOutlinePlus className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <div className="space-y-2 min-h-[200px] bg-gray-50/50 rounded-xl p-2">
              {tasks.map((task) => (
                <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task.id)} />
              ))}
              {tasks.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-xs text-gray-400">No tasks</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
