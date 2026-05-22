import bcrypt from "bcryptjs";
import { prisma } from "../config/database";
import { signToken } from "../utils/jwt";
import { AppError } from "../middleware/errorHandler";

export async function registerUser(data: { email: string; name: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      password: hashedPassword,
    },
    select: { id: true, email: true, name: true, role: true, createdAt: true },
  });

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  return { user, token };
}

export async function loginUser(data: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) {
    throw new AppError(401, "Invalid credentials");
  }

  const valid = await bcrypt.compare(data.password, user.password);
  if (!valid) {
    throw new AppError(401, "Invalid credentials");
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });
  return {
    user: { id: user.id, email: user.email, name: user.name, role: user.role },
    token,
  };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      avatar: true,
      createdAt: true,
      _count: { select: { assignedTasks: true, ownedProjects: true } },
    },
  });

  if (!user) {
    throw new AppError(404, "User not found");
  }
  return user;
}

export async function updateProfile(userId: string, data: { name?: string; avatar?: string }) {
  return prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, email: true, name: true, role: true, avatar: true },
  });
}
