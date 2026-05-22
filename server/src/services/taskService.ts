import { TaskStatus, TaskPriority } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../middleware/errorHandler";

interface CreateTaskData {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  assigneeId?: string;
  projectId: string;
  labelIds?: string[];
}

interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  assigneeId?: string | null;
  order?: number;
  labelIds?: string[];
}

interface TaskFilters {
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  search?: string;
  page?: number;
  limit?: number;
}

const taskInclude = {
  assignee: { select: { id: true, name: true, email: true, avatar: true } },
  reporter: { select: { id: true, name: true, email: true } },
  labels: { include: { label: true } },
  _count: { select: { comments: true } },
};

export async function createTask(data: CreateTaskData, reporterId: string) {
  const maxOrder = await prisma.task.aggregate({
    where: { projectId: data.projectId, status: data.status || "TODO" },
    _max: { order: true },
  });

  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      status: data.status,
      priority: data.priority,
      dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
      assigneeId: data.assigneeId,
      projectId: data.projectId,
      reporterId,
      order: (maxOrder._max.order ?? -1) + 1,
      ...(data.labelIds?.length
        ? { labels: { create: data.labelIds.map((labelId) => ({ labelId })) } }
        : {}),
    },
    include: taskInclude,
  });

  await prisma.activityLog.create({
    data: { action: "TASK_CREATED", entityType: "task", entityId: task.id, userId: reporterId },
  });

  if (data.assigneeId && data.assigneeId !== reporterId) {
    await prisma.notification.create({
      data: {
        message: `You were assigned to task "${task.title}"`,
        type: "TASK_ASSIGNED",
        userId: data.assigneeId,
        linkUrl: `/projects/${data.projectId}`,
      },
    });
  }

  return task;
}

export async function getProjectTasks(projectId: string, filters: TaskFilters) {
  const page = filters.page || 1;
  const limit = filters.limit || 50;

  const where: Record<string, unknown> = { projectId };
  if (filters.status) where.status = filters.status;
  if (filters.priority) where.priority = filters.priority;
  if (filters.assigneeId) where.assigneeId = filters.assigneeId;
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: "insensitive" } },
      { description: { contains: filters.search, mode: "insensitive" } },
    ];
  }

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: [{ status: "asc" }, { order: "asc" }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  return { tasks, total, page, limit };
}

export async function getTasksByStatus(projectId: string) {
  const tasks = await prisma.task.findMany({
    where: { projectId },
    include: taskInclude,
    orderBy: { order: "asc" },
  });

  const columns: Record<string, typeof tasks> = {
    BACKLOG: [],
    TODO: [],
    IN_PROGRESS: [],
    IN_REVIEW: [],
    DONE: [],
    CANCELLED: [],
  };

  for (const task of tasks) {
    columns[task.status].push(task);
  }

  return columns;
}

export async function getTaskById(taskId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      ...taskInclude,
      comments: {
        include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!task) throw new AppError(404, "Task not found");
  return task;
}

export async function updateTask(taskId: string, data: UpdateTaskData, userId: string) {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) throw new AppError(404, "Task not found");

  const { labelIds, ...updateData } = data;
  const processedData: Record<string, unknown> = { ...updateData };
  if (data.dueDate !== undefined) {
    processedData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
  }

  if (labelIds) {
    await prisma.taskLabel.deleteMany({ where: { taskId } });
    if (labelIds.length > 0) {
      await prisma.taskLabel.createMany({
        data: labelIds.map((labelId) => ({ taskId, labelId })),
      });
    }
  }

  const task = await prisma.task.update({
    where: { id: taskId },
    data: processedData,
    include: taskInclude,
  });

  await prisma.activityLog.create({
    data: {
      action: "TASK_UPDATED",
      entityType: "task",
      entityId: taskId,
      userId,
      metadata: { changes: Object.keys(data) },
    },
  });

  if (data.assigneeId && data.assigneeId !== userId && data.assigneeId !== existing.assigneeId) {
    await prisma.notification.create({
      data: {
        message: `You were assigned to task "${task.title}"`,
        type: "TASK_ASSIGNED",
        userId: data.assigneeId,
        linkUrl: `/projects/${task.projectId}`,
      },
    });
  }

  return task;
}

export async function deleteTask(taskId: string, userId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new AppError(404, "Task not found");

  await prisma.task.delete({ where: { id: taskId } });

  await prisma.activityLog.create({
    data: { action: "TASK_DELETED", entityType: "task", entityId: taskId, userId },
  });
}

export async function reorderTasks(projectId: string, updates: { id: string; status: TaskStatus; order: number }[]) {
  const operations = updates.map((u) =>
    prisma.task.update({
      where: { id: u.id },
      data: { status: u.status, order: u.order },
    }),
  );
  await prisma.$transaction(operations);
}
