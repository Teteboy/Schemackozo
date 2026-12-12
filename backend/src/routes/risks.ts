import { Router } from "express";
import * as risk from "../controllers/riskController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", risk.getCatalog);
router.get("/questionnaire", risk.getQuestionnaire);
router.get("/assessments", authenticate, authorize("admin", "staff"), risk.listAssessments);
router.post("/assessments", risk.createAssessment);
router.get("/assessments/:id", risk.getAssessment);

export default router;
