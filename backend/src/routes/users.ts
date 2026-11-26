import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", authenticate, authorize("admin"), userController.createUser);
router.post("/send-email", authenticate, authorize("admin"), userController.sendAdminEmail);
router.get("/profile", authenticate, userController.getProfile);
router.get("/team", authenticate, authorize("admin", "staff"), userController.listTeam);
router.get("/:id", authenticate, authorize("admin", "staff"), userController.getUserById);
router.patch("/profile", authenticate, userController.updateProfile);
router.patch("/:id", authenticate, authorize("admin"), userController.updateUser);
router.patch("/:id/role", authenticate, authorize("admin"), userController.updateUserRole);
router.patch("/:id/otp", authenticate, authorize("admin"), userController.updateUserOtp);
router.delete("/:id", authenticate, authorize("admin"), userController.deleteUser);

export default router;

