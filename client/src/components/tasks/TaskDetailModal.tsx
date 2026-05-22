"use client";

import { useState, useEffect, useCallback } from "react";
import Modal from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import { Task, Comment, ProjectMember, TaskStatus, TaskPriority } from "@/types";
import { api } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { HiOutlinePaperAirplane } from "react-icons/hi2";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  taskId: string | null;
  members: ProjectMember[];
  onUpdate: (taskId: string, data: Partial<Task>) => Promise<void>;
  onDelete: (taskId: string) => Promise<void>;
}

export default function TaskDetailModal({ isOpen, onClose, taskId, members, onUpdate, onDelete }: Props) {
  const [task, setTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const loadTask = useCallback(async () => {
    if (!taskId) return;
    try {
      setLoading(true);
      const data = await api.get<Task>(`/tasks/${taskId}`);
      setTask(data);
      setTitle(data.title);
      setDescription(data.description || "");
      if (data.comments) setComments(data.comments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [taskId]);

  useEffect(() => {
    if (isOpen && taskId) loadTask();
  }, [isOpen, taskId, loadTask]);

  const handleStatusChange = async (status: TaskStatus) => {
    if (!task) return;
    await onUpdate(task.id, { status });
    setTask((prev) => (prev ? { ...prev, status } : null));
  };

  const handlePriorityChange = async (priority: TaskPriority) => {
    if (!task) return;
    await onUpdate(task.id, { priority });
    setTask((prev) => (prev ? { ...prev, priority } : null));
  };

  const handleAssigneeChange = async (assigneeId: string) => {
    if (!task) return;
    const value = assigneeId || null;
    await onUpdate(task.id, { assigneeId: value } as Partial<Task>);
    const assignee = members.find((m) => m.userId === assigneeId);
    setTask((prev) =>
      prev
        ? { ...prev, assigneeId: value || undefined, assignee: assignee?.user || undefined }
        : null,
    );
  };

  const handleSaveEdit = async () => {
    if (!task) return;
    await onUpdate(task.id, { title, description });
    setTask((prev) => (prev ? { ...prev, title, description } : null));
    setEditing(false);
    toast.success("Task updated");
  };

  const handleAddComment = async () => {
    if (!task || !newComment.trim()) return;
    try {
      const comment = await api.post<Comment>(`/comments/task/${task.id}`, {
        content: newComment,
      });
      setComments((prev) => [...prev, comment]);
      setNewComment("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add comment");
    }
  };

  const handleDelete = async () => {
    if (!task || !confirm("Delete this task?")) return;
    await onDelete(task.id);
    onClose();
    toast.success("Task deleted");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={loading ? "Loading..." : task?.title || ""} size="lg">
      {loading || !task ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600" />
        </div>
      ) : (
        <div className="space-y-6">
          {editing ? (
            <div className="space-y-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field text-lg font-semibold"
              />
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input-field resize-none"
                rows={3}
              />
              <div className="flex gap-2">
                <button onClick={handleSaveEdit} className="btn-primary text-sm">
                  Save
                </button>
                <button onClick={() => setEditing(false)} className="btn-secondary text-sm">
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div>
              {task.description && <p className="text-gray-600">{task.description}</p>}
              <button onClick={() => setEditing(true)} className="text-sm text-primary-600 hover:text-primary-700 mt-2">
                Edit
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                className="input-field text-sm"
              >
                <option value="BACKLOG">Backlog</option>
                <option value="TODO">To Do</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="IN_REVIEW">In Review</option>
                <option value="DONE">Done</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Priority</label>
              <select
                value={task.priority}
                onChange={(e) => handlePriorityChange(e.target.value as TaskPriority)}
                className="input-field text-sm"
              >
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Assignee</label>
              <select
                value={task.assigneeId || ""}
                onChange={(e) => handleAssigneeChange(e.target.value)}
                className="input-field text-sm"
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.user.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">Reporter</label>
              <p className="text-sm text-gray-700 py-2">{task.reporter.name}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {task.labels.map(({ label }) => (
              <Badge key={label.id} label={label.name} color={label.color} />
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">
              Comments ({comments.length})
            </h3>

            <div className="space-y-3 max-h-60 overflow-y-auto mb-4">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-medium text-primary-700">
                      {comment.user.name.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-lg p-2.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-900">{comment.user.name}</span>
                      <span className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mt-0.5">{comment.content}</p>
                  </div>
                </div>
              ))}
              {comments.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-2">No comments yet</p>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                className="input-field text-sm"
                placeholder="Write a comment..."
              />
              <button onClick={handleAddComment} className="btn-primary px-3">
                <HiOutlinePaperAirplane className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button onClick={handleDelete} className="btn-danger text-sm">
              Delete Task
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
