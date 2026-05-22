"use client";

import { Task } from "@/types";
import Badge from "@/components/ui/Badge";
import { HiOutlineChatBubbleLeft, HiOutlineCalendar } from "react-icons/hi2";
import { format } from "date-fns";

interface TaskCardProps {
  task: Task;
  onClick: () => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "DONE";

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg border border-gray-200 p-3 cursor-pointer hover:shadow-md hover:border-primary-200 transition-all group"
    >
      <div className="flex items-start gap-2 mb-2">
        <div className="flex flex-wrap gap-1">
          <Badge label={task.priority} />
          {task.labels.map(({ label }) => (
            <Badge key={label.id} label={label.name} color={label.color} />
          ))}
        </div>
      </div>

      <h4 className="text-sm font-medium text-gray-900 group-hover:text-primary-700 transition-colors line-clamp-2">
        {task.title}
      </h4>

      {task.description && (
        <p className="text-xs text-gray-500 mt-1 line-clamp-1">{task.description}</p>
      )}

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          {task.dueDate && (
            <span
              className={`flex items-center gap-1 text-xs ${isOverdue ? "text-red-600" : "text-gray-500"}`}
            >
              <HiOutlineCalendar className="w-3.5 h-3.5" />
              {format(new Date(task.dueDate), "MMM d")}
            </span>
          )}
          {task._count.comments > 0 && (
            <span className="flex items-center gap-1 text-xs text-gray-500">
              <HiOutlineChatBubbleLeft className="w-3.5 h-3.5" />
              {task._count.comments}
            </span>
          )}
        </div>

        {task.assignee && (
          <div
            className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center"
            title={task.assignee.name}
          >
            <span className="text-xs font-medium text-primary-700">
              {task.assignee.name.charAt(0)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
