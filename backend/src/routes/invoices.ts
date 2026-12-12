import { Router } from "express";
import * as invoiceController from "../controllers/invoiceController.js";
import { authenticate, authorize, requireActiveProject } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", authenticate, requireActiveProject, invoiceController.listInvoices);
router.get("/:id", authenticate, requireActiveProject, invoiceController.getInvoice);
router.get("/:id/pdf", authenticate, requireActiveProject, invoiceController.downloadInvoice);
router.post("/:id/send", authenticate, requireActiveProject, invoiceController.sendInvoice);
router.post("/", authenticate, authorize("admin", "staff"), invoiceController.createInvoice);
router.post("/:id/pay", authenticate, authorize("admin", "staff"), invoiceController.markInvoicePaid);
router.patch("/:id", authenticate, authorize("admin", "staff"), invoiceController.updateInvoice);
router.delete("/:id", authenticate, authorize("admin"), invoiceController.deleteInvoice);

export default router;

