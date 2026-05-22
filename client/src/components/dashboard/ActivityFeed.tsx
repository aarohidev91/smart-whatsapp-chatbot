"use client";

import { ActivityLog } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface ActivityFeedProps {
  activities: ActivityLog[];
}

const actionLabels: Record<string, string> = {
  PROJECT_CREATED: "created a project",
  PROJECT_UPDATED: "updated a project",
  TASK_CREATED: "created a task",
  TASK_UPDATED: "updated a task",
  TASK_DELETED: "deleted a task",
  COMMENT_ADDED: "added a comment",
};

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  if (activities.length === 0) {
    return <p className="text-sm text-gray-500 text-center py-8">No recent activity</p>;
  }

  return (
    <div className="space-y-4">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start gap-3">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
            <span className="text-primary-700 font-medium text-xs">
              {activity.user.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-900">
              <span className="font-medium">{activity.user.name}</span>{" "}
              {actionLabels[activity.action] || activity.action}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
