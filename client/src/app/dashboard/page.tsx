"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/AppLayout";
import StatsCard from "@/components/dashboard/StatsCard";
import ActivityFeed from "@/components/dashboard/ActivityFeed";
import { api } from "@/lib/api";
import { DashboardStats } from "@/types";
import {
  HiOutlineFolder,
  HiOutlineClipboardDocumentList,
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.get<DashboardStats>("/analytics/dashboard");
        setStats(data);
      } catch (err) {
        console.error("Failed to load dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your projects and tasks</p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Projects"
              value={stats.totalProjects}
              icon={<HiOutlineFolder className="w-6 h-6 text-primary-600" />}
              color="bg-primary-50"
            />
            <StatsCard
              title="Total Tasks"
              value={stats.totalTasks}
              icon={<HiOutlineClipboardDocumentList className="w-6 h-6 text-blue-600" />}
              color="bg-blue-50"
            />
            <StatsCard
              title="Completed"
              value={stats.completedTasks}
              icon={<HiOutlineCheckCircle className="w-6 h-6 text-green-600" />}
              trend={`${stats.completionRate}% completion rate`}
              color="bg-green-50"
            />
            <StatsCard
              title="Overdue"
              value={stats.overdueTasks}
              icon={<HiOutlineExclamationTriangle className="w-6 h-6 text-amber-600" />}
              color="bg-amber-50"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
              <ActivityFeed activities={stats.recentActivity} />
            </div>

            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Completion Rate</span>
                  <span className="text-sm font-medium text-gray-900">{stats.completionRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${stats.completionRate}%` }}
                  />
                </div>

                <div className="pt-4 space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Active Projects</span>
                    <span className="text-sm font-bold text-gray-900">{stats.totalProjects}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Pending Tasks</span>
                    <span className="text-sm font-bold text-gray-900">
                      {stats.totalTasks - stats.completedTasks}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-600">Unread Notifications</span>
                    <span className="text-sm font-bold text-gray-900">
                      {stats.unreadNotifications}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <p className="text-gray-500 text-center py-20">Failed to load dashboard data</p>
      )}
    </AppLayout>
  );
}
