import { prisma } from "../config/database";

export async function getDashboardStats(userId: string) {
  const [totalProjects, totalTasks, completedTasks, overdueTasks, recentActivity, notifications] =
    await Promise.all([
      prisma.project.count({ where: { members: { some: { userId } } } }),
      prisma.task.count({
        where: { project: { members: { some: { userId } } } },
      }),
      prisma.task.count({
        where: { project: { members: { some: { userId } } }, status: "DONE" },
      }),
      prisma.task.count({
        where: {
          project: { members: { some: { userId } } },
          dueDate: { lt: new Date() },
          status: { notIn: ["DONE", "CANCELLED"] },
        },
      }),
      prisma.activityLog.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: { user: { select: { id: true, name: true } } },
      }),
      prisma.notification.count({ where: { userId, read: false } }),
    ]);

  return {
    totalProjects,
    totalTasks,
    completedTasks,
    overdueTasks,
    completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
    unreadNotifications: notifications,
    recentActivity,
  };
}

export async function getProjectAnalytics(projectId: string) {
  const projectTaskIds = await prisma.task.findMany({
    where: { projectId },
    select: { id: true },
  });
  const taskIds = projectTaskIds.map((t) => t.id);

  const [tasksByStatus, tasksByPriority, tasksByAssignee, recentActivity] = await Promise.all([
    prisma.task.groupBy({
      by: ["status"],
      where: { projectId },
      _count: true,
    }),
    prisma.task.groupBy({
      by: ["priority"],
      where: { projectId },
      _count: true,
    }),
    prisma.task.groupBy({
      by: ["assigneeId"],
      where: { projectId, assigneeId: { not: null } },
      _count: true,
    }),
    prisma.activityLog.findMany({
      where: { entityType: "task", entityId: { in: taskIds } },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: { user: { select: { id: true, name: true } } },
    }),
  ]);

  const assigneeIds = tasksByAssignee.map((t) => t.assigneeId).filter(Boolean) as string[];
  const assignees = await prisma.user.findMany({
    where: { id: { in: assigneeIds } },
    select: { id: true, name: true },
  });

  const assigneeMap = new Map(assignees.map((a) => [a.id, a.name]));

  return {
    tasksByStatus: tasksByStatus.map((s) => ({ status: s.status, count: s._count })),
    tasksByPriority: tasksByPriority.map((p) => ({ priority: p.priority, count: p._count })),
    tasksByAssignee: tasksByAssignee.map((a) => ({
      assigneeId: a.assigneeId,
      assigneeName: a.assigneeId ? assigneeMap.get(a.assigneeId) || "Unknown" : "Unassigned",
      count: a._count,
    })),
    recentActivity,
  };
}

export async function getUserNotifications(userId: string, unreadOnly = false) {
  return prisma.notification.findMany({
    where: { userId, ...(unreadOnly ? { read: false } : {}) },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function markNotificationsRead(userId: string, ids?: string[]) {
  const where = ids ? { userId, id: { in: ids } } : { userId };
  await prisma.notification.updateMany({ where, data: { read: true } });
}
