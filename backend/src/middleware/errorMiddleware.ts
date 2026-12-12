import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import multer from "multer";
import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

export const errorHandler = (
  err: Error | ApiError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(env.NODE_ENV === "development" && { stack: err.stack }),
    });
  }

  if (err instanceof multer.MulterError) {
    return res.status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ success: false, message: err.code === "LIMIT_FILE_SIZE" ? "Fichier trop volumineux" : err.message });
  }

  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: `Validation error: ${err.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join(", ")}`,
      errors: err.issues,
    });
  }

  console.error("Unexpected error:", err);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
    ...(env.NODE_ENV === "development" && { stack: err.stack, message: err.message }),
  });
};

export const notFoundHandler = (_req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError("Route not found", 404));
};

