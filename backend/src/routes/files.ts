import { Router } from "express";
import * as os from "../controllers/osController.js";
import { authenticate, authorize, requireActiveProject } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/", authenticate, requireActiveProject, os.filesList);
router.post("/", authenticate, authorize("admin", "staff"), os.fileCreate);
router.delete("/:id", authenticate, authorize("admin", "staff"), os.fileDelete);
export default router;
