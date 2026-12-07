import type { RequestHandler } from "express";
import { AppError } from "../utils/app-error";

export const notFoundMiddleware: RequestHandler = (
  req,
  res,
  next
) => {
  next(
    new AppError(
      `Route not found: ${req.originalUrl}`,
      404
    )
  );
};