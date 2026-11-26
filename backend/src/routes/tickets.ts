import { Router } from "express";
import * as ticketController from "../controllers/ticketController.js";
import { authenticate, authorize, requireActiveProject } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticate, requireActiveProject, ticketController.listTickets);
router.get("/:id", authenticate, requireActiveProject, ticketController.getTicket);
router.post("/", authenticate, requireActiveProject, ticketController.createTicket);
router.patch("/:id", authenticate, requireActiveProject, ticketController.updateTicket);
router.post("/:id/replies", authenticate, requireActiveProject, ticketController.addReply);
router.delete("/:id", authenticate, authorize("admin", "staff"), ticketController.deleteTicket);

export default router;

