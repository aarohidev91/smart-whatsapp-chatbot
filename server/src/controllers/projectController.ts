import { Response, NextFunction } from "express";
import { z } from "zod";
import * as projectService from "../services/projectService";
import { AuthRequest } from "../middleware/auth";
import { sendSuccess } from "../utils/helpers";

export const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  status: z.enum(["ACTIVE", "ARCHIVED", "COMPLETED"]).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const addMemberSchema = z.object({
  email: z.string().email(),
  role: z.enum(["ADMIN", "MANAGER", "MEMBER"]).optional().default("MEMBER"),
});

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = createProjectSchema.parse(req.body);
    const project = await projectService.createProject(data, req.user!.userId);
    sendSuccess(res, project, 201);
  } catch (err) {
    next(err);
  }
}

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const status = req.query.status as string | undefined;
    const projects = await projectService.getUserProjects(
      req.user!.userId,
      status as "ACTIVE" | "ARCHIVED" | "COMPLETED" | undefined,
    );
    sendSuccess(res, projects);
  } catch (err) {
    next(err);
  }
}

export async function getById(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const project = await projectService.getProjectById(req.params.id, req.user!.userId);
    sendSuccess(res, project);
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = updateProjectSchema.parse(req.body);
    const project = await projectService.updateProject(req.params.id, data, req.user!.userId);
    sendSuccess(res, project);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await projectService.deleteProject(req.params.id, req.user!.userId);
    sendSuccess(res, { message: "Project deleted" });
  } catch (err) {
    next(err);
  }
}

export async function addMember(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = addMemberSchema.parse(req.body);
    const member = await projectService.addProjectMember(req.params.id, data.email, data.role as "ADMIN" | "MANAGER" | "MEMBER", req.user!.userId);
    sendSuccess(res, member, 201);
  } catch (err) {
    next(err);
  }
}

export async function removeMember(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await projectService.removeProjectMember(req.params.id, req.params.memberId, req.user!.userId);
    sendSuccess(res, { message: "Member removed" });
  } catch (err) {
    next(err);
  }
}
