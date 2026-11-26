export class ApiError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const badRequest = (msg: string) => new ApiError(msg, 400);
export const unauthorized = (msg = "Unauthorized") => new ApiError(msg, 401);
export const forbidden = (msg = "Forbidden") => new ApiError(msg, 403);
export const notFound = (msg = "Not found") => new ApiError(msg, 404);
export const conflict = (msg: string) => new ApiError(msg, 409);
export const internal = (msg = "Internal server error") => new ApiError(msg, 500);

