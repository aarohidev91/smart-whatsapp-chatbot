"use client";

import { useState } from "react";
import Link from "next/link";
import AppLayout from "@/components/layout/AppLayout";
import CreateProjectModal from "@/components/projects/CreateProjectModal";
import { useProjects } from "@/hooks/useProjects";
import { HiOutlinePlus, HiOutlineFolder } from "react-icons/hi2";

export default function ProjectsPage() {
  const { projects, loading, createProject } = useProjects();
  const [showCreate, setShowCreate] = useState(false);

  return (
    <AppLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-500 mt-1">Manage all your projects</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <HiOutlinePlus className="w-5 h-5" />
          New Project
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20">
          <HiOutlineFolder className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900">No projects yet</h3>
          <p className="text-gray-500 mt-1 mb-4">Create your first project to get started</p>
          <button onClick={() => setShowCreate(true)} className="btn-primary">
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <div className="card hover:shadow-md transition-shadow cursor-pointer group">
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${project.color}20` }}
                  >
                    <HiOutlineFolder className="w-5 h-5" style={{ color: project.color }} />
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full ${
                      project.status === "ACTIVE"
                        ? "bg-green-100 text-green-700"
                        : project.status === "COMPLETED"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {project.status}
                  </span>
                </div>

                <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
                  {project.name}
                </h3>
                {project.description && (
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{project.description}</p>
                )}

                <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
                  <div className="flex -space-x-2">
                    {project.members.slice(0, 4).map((m) => (
                      <div
                        key={m.id}
                        className="w-7 h-7 rounded-full bg-primary-100 border-2 border-white flex items-center justify-center"
                        title={m.user.name}
                      >
                        <span className="text-xs font-medium text-primary-700">
                          {m.user.name.charAt(0)}
                        </span>
                      </div>
                    ))}
                    {project._count.members > 4 && (
                      <div className="w-7 h-7 rounded-full bg-gray-100 border-2 border-white flex items-center justify-center">
                        <span className="text-xs font-medium text-gray-500">
                          +{project._count.members - 4}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">{project._count.tasks} tasks</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <CreateProjectModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreate={async (data) => {
          await createProject(data);
        }}
      />
    </AppLayout>
  );
}
