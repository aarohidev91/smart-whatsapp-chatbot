"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Project } from "@/types";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.get<Project[]>("/projects");
      setProjects(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const createProject = async (data: { name: string; description?: string; color?: string }) => {
    const project = await api.post<Project>("/projects", data);
    setProjects((prev) => [project, ...prev]);
    return project;
  };

  const updateProject = async (id: string, data: Partial<Project>) => {
    const updated = await api.patch<Project>(`/projects/${id}`, data);
    setProjects((prev) => prev.map((p) => (p.id === id ? updated : p)));
    return updated;
  };

  const deleteProject = async (id: string) => {
    await api.delete(`/projects/${id}`);
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  return { projects, loading, error, fetchProjects, createProject, updateProject, deleteProject };
}
