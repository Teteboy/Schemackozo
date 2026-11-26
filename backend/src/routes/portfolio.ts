import { Router } from "express";
import * as portfolioController from "../controllers/portfolioController.ts";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", portfolioController.listPortfolio);
router.get("/:id", portfolioController.getPortfolioItem);
router.post("/", authenticate, authorize("admin", "staff"), portfolioController.createPortfolioItem);
router.patch("/:id", authenticate, authorize("admin", "staff"), portfolioController.updatePortfolioItem);
// Backward compatibility: some admin UIs call PUT for updates
router.put("/:id", authenticate, authorize("admin", "staff"), portfolioController.updatePortfolioItem);
router.delete("/:id", authenticate, authorize("admin"), portfolioController.deletePortfolioItem);

export default router;

