import { Router } from "express";
import * as clientController from "../controllers/clientController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticate, authorize("admin", "staff"), clientController.listClients);
router.get("/:id", authenticate, authorize("admin", "staff"), clientController.getClient);
router.post("/", authenticate, authorize("admin", "staff"), clientController.createClient);
router.patch("/:id", authenticate, authorize("admin", "staff"), clientController.updateClient);
router.delete("/:id", authenticate, authorize("admin"), clientController.deleteClient);

export default router;

