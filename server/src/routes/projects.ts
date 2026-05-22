import { Router } from "express";
import * as projectController from "../controllers/projectController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.use(authenticate);

router.post("/", projectController.create);
router.get("/", projectController.list);
router.get("/:id", projectController.getById);
router.patch("/:id", projectController.update);
router.delete("/:id", projectController.remove);
router.post("/:id/members", projectController.addMember);
router.delete("/:id/members/:memberId", projectController.removeMember);

export default router;
