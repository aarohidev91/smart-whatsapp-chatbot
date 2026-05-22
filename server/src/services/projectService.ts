import { ProjectStatus, Role } from "@prisma/client";
import { prisma } from "../config/database";
import { AppError } from "../middleware/errorHandler";

export async function createProject(data: { name: string; description?: string; color?: string }, userId: string) {
  const project = await prisma.project.create({
    data: {
      name: data.name,
      description: data.description,
      color: data.color,
      ownerId: userId,
      members: {
        create: { userId, role: Role.ADMIN },
      },
    },
    include: { owner: { select: { id: true, name: true, email: true } }, _count: { select: { tasks: true, members: true } } },
  });

  await prisma.activityLog.create({
    data: { action: "PROJECT_CREATED", entityType: "project", entityId: project.id, userId },
  });

  return project;
}

export async function getUserProjects(userId: string, status?: ProjectStatus) {
  return prisma.project.findMany({
    where: {
      members: { some: { userId } },
      ...(status ? { status } : {}),
    },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: { select: { tasks: true, members: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
        take: 5,
      },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getProjectById(projectId: string, userId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      members: {
        include: { user: { select: { id: true, name: true, email: true, avatar: true, role: true } } },
      },
      labels: true,
      _count: { select: { tasks: true, members: true } },
    },
  });

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  const isMember = project.members.some((m) => m.userId === userId);
  if (!isMember) {
    throw new AppError(403, "You are not a member of this project");
  }

  return project;
}

export async function updateProject(projectId: string, data: { name?: string; description?: string; status?: ProjectStatus; color?: string }, userId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new AppError(404, "Project not found");
  if (project.ownerId !== userId) {
    const member = await prisma.projectMember.findUnique({
      where: { projectId_userId: { projectId, userId } },
    });
    if (!member || member.role === Role.MEMBER) {
      throw new AppError(403, "Only project owner or manager can update project");
    }
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data,
    include: { owner: { select: { id: true, name: true, email: true } }, _count: { select: { tasks: true, members: true } } },
  });

  await prisma.activityLog.create({
    data: { action: "PROJECT_UPDATED", entityType: "project", entityId: projectId, userId, metadata: data },
  });

  return updated;
}

export async function deleteProject(projectId: string, userId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new AppError(404, "Project not found");
  if (project.ownerId !== userId) throw new AppError(403, "Only the owner can delete a project");

  await prisma.project.delete({ where: { id: projectId } });
}

export async function addProjectMember(projectId: string, memberEmail: string, role: Role, requesterId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new AppError(404, "Project not found");

  const requester = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: requesterId } },
  });
  if (!requester || requester.role === Role.MEMBER) {
    throw new AppError(403, "Only project admin or manager can add members");
  }

  const user = await prisma.user.findUnique({ where: { email: memberEmail } });
  if (!user) throw new AppError(404, "User not found");

  const membership = await prisma.projectMember.upsert({
    where: { projectId_userId: { projectId, userId: user.id } },
    update: { role },
    create: { projectId, userId: user.id, role },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  await prisma.notification.create({
    data: {
      message: `You were added to project "${project.name}"`,
      type: "PROJECT_INVITE",
      userId: user.id,
      linkUrl: `/projects/${projectId}`,
    },
  });

  return membership;
}

export async function removeProjectMember(projectId: string, memberId: string, requesterId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new AppError(404, "Project not found");
  if (project.ownerId === memberId) throw new AppError(400, "Cannot remove the project owner");

  const requester = await prisma.projectMember.findUnique({
    where: { projectId_userId: { projectId, userId: requesterId } },
  });
  if (!requester || requester.role === Role.MEMBER) {
    throw new AppError(403, "Only project admin or manager can remove members");
  }

  await prisma.projectMember.delete({
    where: { projectId_userId: { projectId, userId: memberId } },
  });
}
