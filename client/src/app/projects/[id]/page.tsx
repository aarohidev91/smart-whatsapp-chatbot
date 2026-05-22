"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import AppLayout from "@/components/layout/AppLayout";
import KanbanBoard from "@/components/tasks/KanbanBoard";
import CreateTaskModal from "@/components/tasks/CreateTaskModal";
import TaskDetailModal from "@/components/tasks/TaskDetailModal";
import { useTasks } from "@/hooks/useTasks";
import { api } from "@/lib/api";
import { Project, TaskStatus, ProjectAnalytics } from "@/types";
import {
  HiOutlinePlus,
  HiOutlineChartBar,
  HiOutlineUserPlus,
} from "react-icons/hi2";
import toast from "react-hot-toast";

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.id as string;
  const { columns, loading: tasksLoading, fetchKanban, createTask, updateTask, deleteTask } = useTasks(projectId);

  const [project, setProject] = useState<Project | null>(null);
  const [analytics, setAnalytics] = useState<ProjectAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [createTaskStatus, setCreateTaskStatus] = useState<TaskStatus>("TODO");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [showInvite, setShowInvite] = useState(false);

  const loadProject = useCallback(async () => {
    try {
      const data = await api.get<Project>(`/projects/${projectId}`);
      setProject(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const loadAnalytics = useCallback(async () => {
    try {
      const data = await api.get<ProjectAnalytics>(`/analytics/projects/${projectId}`);
      setAnalytics(data);
    } catch (err) {
      console.error(err);
    }
  }, [projectId]);

  useEffect(() => {
    loadProject();
    fetchKanban();
  }, [loadProject, fetchKanban]);

  useEffect(() => {
    if (showAnalytics) loadAnalytics();
  }, [showAnalytics, loadAnalytics]);

  const handleAddTask = (status: TaskStatus) => {
    setCreateTaskStatus(status);
    setShowCreateTask(true);
  };

  const handleInvite = async () => {
    if (!inviteEmail) return;
    try {
      await api.post(`/projects/${projectId}/members`, { email: inviteEmail, role: "MEMBER" });
      toast.success("Member invited!");
      setInviteEmail("");
      setShowInvite(false);
      loadProject();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to invite member");
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      </AppLayout>
    );
  }

  if (!project) {
    return (
      <AppLayout>
        <p className="text-center text-gray-500 py-20">Project not found</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${project.color}20` }}
          >
            <span className="text-lg font-bold" style={{ color: project.color }}>
              {project.name.charAt(0)}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            {project.description && <p className="text-sm text-gray-500">{project.description}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowAnalytics(!showAnalytics)}
            className={`btn-secondary flex items-center gap-2 text-sm ${showAnalytics ? "bg-primary-50 border-primary-200 text-primary-700" : ""}`}
          >
            <HiOutlineChartBar className="w-4 h-4" />
            Analytics
          </button>
          <button
            onClick={() => setShowInvite(!showInvite)}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <HiOutlineUserPlus className="w-4 h-4" />
            Invite
          </button>
          <button
            onClick={() => handleAddTask("TODO")}
            className="btn-primary flex items-center gap-2 text-sm"
          >
            <HiOutlinePlus className="w-4 h-4" />
            Add Task
          </button>
        </div>
      </div>

      {showInvite && (
        <div className="card mb-6 flex items-center gap-3">
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            className="input-field flex-1"
            placeholder="Enter email to invite..."
          />
          <button onClick={handleInvite} className="btn-primary text-sm">
            Send Invite
          </button>
          <button onClick={() => setShowInvite(false)} className="btn-secondary text-sm">
            Cancel
          </button>
        </div>
      )}

      {showAnalytics && analytics && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Tasks by Status</h3>
            <div className="space-y-2">
              {analytics.tasksByStatus.map((s) => (
                <div key={s.status} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{s.status.replace("_", " ")}</span>
                  <span className="text-sm font-bold text-gray-900">{s.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Tasks by Priority</h3>
            <div className="space-y-2">
              {analytics.tasksByPriority.map((p) => (
                <div key={p.priority} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{p.priority}</span>
                  <span className="text-sm font-bold text-gray-900">{p.count}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Tasks by Assignee</h3>
            <div className="space-y-2">
              {analytics.tasksByAssignee.map((a) => (
                <div key={a.assigneeId} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">{a.assigneeName}</span>
                  <span className="text-sm font-bold text-gray-900">{a.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-4">
        <div className="flex -space-x-2">
          {project.members.slice(0, 6).map((m) => (
            <div
              key={m.id}
              className="w-8 h-8 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center"
              title={`${m.user.name} (${m.role})`}
            >
              <span className="text-xs font-medium text-primary-700">{m.user.name.charAt(0)}</span>
            </div>
          ))}
        </div>
        <span className="text-sm text-gray-500">{project._count.members} members</span>
      </div>

      {tasksLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : (
        <KanbanBoard
          columns={columns}
          members={project.members}
          onTaskClick={(taskId) => setSelectedTaskId(taskId)}
          onAddTask={handleAddTask}
        />
      )}

      <CreateTaskModal
        isOpen={showCreateTask}
        onClose={() => setShowCreateTask(false)}
        projectId={projectId}
        status={createTaskStatus}
        members={project.members}
        onCreate={async (data) => {
          await createTask(data);
        }}
      />

      <TaskDetailModal
        isOpen={!!selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
        taskId={selectedTaskId}
        members={project.members}
        onUpdate={async (taskId, data) => {
          await updateTask(taskId, data);
        }}
        onDelete={async (taskId) => {
          await deleteTask(taskId);
        }}
      />
    </AppLayout>
  );
}
