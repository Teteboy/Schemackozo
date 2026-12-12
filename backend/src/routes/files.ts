import { Router } from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as os from "../controllers/osController.js";
import { env } from "../config/env.js";
import { authenticate, authorize, requireActiveProject } from "../middleware/authMiddleware.js";
import { badRequest } from "../utils/ApiError.js";

const router = Router();

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => { fs.mkdirSync(os.uploadRoot(), { recursive: true }); cb(null, os.uploadRoot()); },
    filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: env.MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => (os.ALLOWED_EXT.includes(path.extname(file.originalname).toLowerCase()) ? cb(null, true) : cb(badRequest("Type de fichier non autorisé"))),
});

router.get("/", authenticate, requireActiveProject, os.filesList);
router.post("/", authenticate, authorize("admin", "staff"), os.fileCreate);
router.post("/upload", authenticate, authorize("admin", "staff"), upload.single("file"), os.fileUpload);
router.get("/:id/download", authenticate, requireActiveProject, os.fileDownload);
router.delete("/:id", authenticate, authorize("admin", "staff"), os.fileDelete);
export default router;
