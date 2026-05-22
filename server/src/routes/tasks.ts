import { Router } from "express";
import * as taskController from "../controllers/taskController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.post("/", taskController.create);
router.get("/project/:projectId", taskController.listByProject);
router.get("/project/:projectId/kanban", taskController.getKanban);
router.put("/project/:projectId/reorder", taskController.reorder);
router.get("/:id", taskController.getById);
router.patch("/:id", taskController.update);
router.delete("/:id", taskController.remove);

export default router;
