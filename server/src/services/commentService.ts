import { prisma } from "../config/database";
import { AppError } from "../middleware/errorHandler";

export async function createComment(taskId: string, content: string, userId: string) {
  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new AppError(404, "Task not found");

  const comment = await prisma.comment.create({
    data: { content, taskId, userId },
    include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
  });

  await prisma.activityLog.create({
    data: { action: "COMMENT_ADDED", entityType: "task", entityId: taskId, userId },
  });

  if (task.assigneeId && task.assigneeId !== userId) {
    await prisma.notification.create({
      data: {
        message: `New comment on "${task.title}"`,
        type: "COMMENT_ADDED",
        userId: task.assigneeId,
        linkUrl: `/projects/${task.projectId}`,
      },
    });
  }

  if (task.reporterId !== userId && task.reporterId !== task.assigneeId) {
    await prisma.notification.create({
      data: {
        message: `New comment on "${task.title}"`,
        type: "COMMENT_ADDED",
        userId: task.reporterId,
        linkUrl: `/projects/${task.projectId}`,
      },
    });
  }

  return comment;
}

export async function getTaskComments(taskId: string) {
  return prisma.comment.findMany({
    where: { taskId },
    include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function updateComment(commentId: string, content: string, userId: string) {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new AppError(404, "Comment not found");
  if (comment.userId !== userId) throw new AppError(403, "You can only edit your own comments");

  return prisma.comment.update({
    where: { id: commentId },
    data: { content },
    include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
  });
}

export async function deleteComment(commentId: string, userId: string) {
  const comment = await prisma.comment.findUnique({ where: { id: commentId } });
  if (!comment) throw new AppError(404, "Comment not found");
  if (comment.userId !== userId) throw new AppError(403, "You can only delete your own comments");

  await prisma.comment.delete({ where: { id: commentId } });
}
