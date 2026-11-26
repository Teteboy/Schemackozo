import { Router } from "express";
import * as leadController from "../controllers/leadController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticate, authorize("admin", "staff"), leadController.listLeads);
router.get("/:id", authenticate, authorize("admin", "staff"), leadController.getLead);
router.post("/", leadController.createLead);
router.patch("/:id", authenticate, authorize("admin", "staff"), leadController.updateLead);
router.delete("/:id", authenticate, authorize("admin"), leadController.deleteLead);
router.post("/:id/convert", authenticate, authorize("admin", "staff"), leadController.convertLead);

export default router;

