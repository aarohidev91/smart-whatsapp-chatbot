import { Response, NextFunction } from "express";
import { z } from "zod";
import * as taskService from "../services/taskService";
import { AuthRequest } from "../middleware/auth";
import { sendSuccess } from "../utils/helpers";
import { paginationMeta } from "../utils/helpers";

export const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "CANCELLED"]).optional(),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).optional(),
  dueDate: z.string().datetime().optional(),
  assigneeId: z.string().optional(),
  projectId: z.string(),
  labelIds: z.array(z.string()).optional(),
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(2000).optional(),
  status: z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "CANCELLED"]).optional(),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).optional(),
  dueDate: z.string().datetime().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
  order: z.number().int().optional(),
  labelIds: z.array(z.string()).optional(),
});

export const reorderSchema = z.object({
  updates: z.array(
    z.object({
      id: z.string(),
      status: z.enum(["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE", "CANCELLED"]),
      order: z.number().int(),
    }),
  ),
});

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = createTaskSchema.parse(req.body);
    const task = await taskService.createTask(data, req.user!.userId);
    sendSuccess(res, task, 201);
  } catch (err) {
    next(err);
  }
}

export async function listByProject(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { status, priority, assigneeId, search, page, limit } = req.query;
    const result = await taskService.getProjectTasks(req.params.projectId, {
      status: status as string | undefined as undefined,
      priority: priority as string | undefined as undefined,
      assigneeId: assigneeId as string | undefined,
      search: search as string | undefined,
      page: page ? parseInt(page as string) : 1,
      limit: limit ? parseInt(limit as string) : 50,
    });
    sendSuccess(res, {
      tasks: result.tasks,
      pagination: paginationMeta(result.total, result.page, result.limit),
    });
  } catch (err) {
    next(err);
  }
}

export async function getKanban(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const columns = await taskService.getTasksByStatus(req.params.projectId);
    sendSuccess(res, columns);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const task = await taskService.getTaskById(req.params.id);
    sendSuccess(res, task);
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = updateTaskSchema.parse(req.body);
    const task = await taskService.updateTask(req.params.id, data, req.user!.userId);
    sendSuccess(res, task);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await taskService.deleteTask(req.params.id, req.user!.userId);
    sendSuccess(res, { message: "Task deleted" });
  } catch (err) {
    next(err);
  }
}

export async function reorder(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = reorderSchema.parse(req.body);
    await taskService.reorderTasks(req.params.projectId, data.updates);
    sendSuccess(res, { message: "Tasks reordered" });
  } catch (err) {
    next(err);
  }
}
