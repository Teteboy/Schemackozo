import { Router } from "express";
import * as dashboardController from "../controllers/dashboardController.js";
import { authenticate, authorize, requireActiveProject } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/admin", authenticate, authorize("admin", "staff"), dashboardController.getAdminStats);
router.get("/client", authenticate, authorize("client", "admin", "staff"), requireActiveProject, dashboardController.getClientDashboard);

export default router;

