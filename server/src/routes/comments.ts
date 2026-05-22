import { Router } from "express";
import * as commentController from "../controllers/commentController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.post("/task/:taskId", commentController.create);
router.get("/task/:taskId", commentController.list);
router.patch("/:id", commentController.update);
router.delete("/:id", commentController.remove);

export default router;
