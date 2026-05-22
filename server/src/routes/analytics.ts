import { Router } from "express";
import * as analyticsController from "../controllers/analyticsController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.get("/dashboard", analyticsController.getDashboard);
router.get("/projects/:projectId", analyticsController.getProjectAnalytics);
router.get("/notifications", analyticsController.getNotifications);
router.post("/notifications/read", analyticsController.markRead);

export default router;
