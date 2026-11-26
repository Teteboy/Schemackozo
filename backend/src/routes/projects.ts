import { Router } from "express";
import * as projectController from "../controllers/projectController.js";
import { authenticate, authorize, requireActiveProject } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/featured", projectController.listFeaturedProjects);
router.get("/public", projectController.listPublicProjects);
router.get("/", authenticate, requireActiveProject, projectController.listProjects);
router.get("/public/:id", projectController.getPublicProject);
router.get("/:id", authenticate, requireActiveProject, projectController.getProject);
router.post("/", authenticate, authorize("admin", "staff"), projectController.createProject);
router.patch("/:id", authenticate, authorize("admin", "staff"), projectController.updateProject);
router.delete("/:id", authenticate, authorize("admin", "staff"), projectController.deleteProject);
router.post("/:id/updates", authenticate, authorize("admin", "staff"), projectController.addProjectUpdate);

export default router;

