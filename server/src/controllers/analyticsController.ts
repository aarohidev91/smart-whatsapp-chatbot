import { Response, NextFunction } from "express";
import * as analyticsService from "../services/analyticsService";
import { AuthRequest } from "../middleware/auth";
import { sendSuccess } from "../utils/helpers";

export async function getDashboard(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const stats = await analyticsService.getDashboardStats(req.user!.userId);
    sendSuccess(res, stats);
  } catch (err) {
    next(err);
  }
}

export async function getProjectAnalytics(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const analytics = await analyticsService.getProjectAnalytics(req.params.projectId);
    sendSuccess(res, analytics);
  } catch (err) {
    next(err);
  }
}

export async function getNotifications(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const unreadOnly = req.query.unread === "true";
    const notifications = await analyticsService.getUserNotifications(req.user!.userId, unreadOnly);
    sendSuccess(res, notifications);
  } catch (err) {
    next(err);
  }
}

export async function markRead(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const ids = req.body.ids as string[] | undefined;
    await analyticsService.markNotificationsRead(req.user!.userId, ids);
    sendSuccess(res, { message: "Notifications marked as read" });
  } catch (err) {
    next(err);
  }
}
