import { Response, NextFunction } from "express";
import { z } from "zod";
import * as commentService from "../services/commentService";
import { AuthRequest } from "../middleware/auth";
import { sendSuccess } from "../utils/helpers";

export const commentSchema = z.object({
  content: z.string().min(1).max(2000),
});

export async function create(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { content } = commentSchema.parse(req.body);
    const comment = await commentService.createComment(req.params.taskId, content, req.user!.userId);
    sendSuccess(res, comment, 201);
  } catch (err) {
    next(err);
  }
}

export async function list(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const comments = await commentService.getTaskComments(req.params.taskId);
    sendSuccess(res, comments);
  } catch (err) {
    next(err);
  }
}

export async function update(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const { content } = commentSchema.parse(req.body);
    const comment = await commentService.updateComment(req.params.id, content, req.user!.userId);
    sendSuccess(res, comment);
  } catch (err) {
    next(err);
  }
}

export async function remove(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    await commentService.deleteComment(req.params.id, req.user!.userId);
    sendSuccess(res, { message: "Comment deleted" });
  } catch (err) {
    next(err);
  }
}
