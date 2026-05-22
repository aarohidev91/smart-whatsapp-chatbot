"use client";

import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import { Task, TaskStatus } from "@/types";

export function useTasks(projectId: string) {
  const [columns, setColumns] = useState<Record<string, Task[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchKanban = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.get<Record<string, Task[]>>(`/tasks/project/${projectId}/kanban`);
      setColumns(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const createTask = async (data: {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: string;
    assigneeId?: string;
    projectId: string;
  }) => {
    const task = await api.post<Task>("/tasks", data);
    setColumns((prev) => ({
      ...prev,
      [task.status]: [...(prev[task.status] || []), task],
    }));
    return task;
  };

  const updateTask = async (taskId: string, data: Partial<Task>) => {
    const updated = await api.patch<Task>(`/tasks/${taskId}`, data);
    setColumns((prev) => {
      const newCols = { ...prev };
      for (const status of Object.keys(newCols)) {
        newCols[status] = newCols[status].filter((t) => t.id !== taskId);
      }
      newCols[updated.status] = [...(newCols[updated.status] || []), updated];
      return newCols;
    });
    return updated;
  };

  const deleteTask = async (taskId: string) => {
    await api.delete(`/tasks/${taskId}`);
    setColumns((prev) => {
      const newCols = { ...prev };
      for (const status of Object.keys(newCols)) {
        newCols[status] = newCols[status].filter((t) => t.id !== taskId);
      }
      return newCols;
    });
  };

  return { columns, loading, error, fetchKanban, createTask, updateTask, deleteTask };
}
