import type { ErrorRequestHandler } from "express";
import { AppError } from "../utils/app-error";

export const errorMiddleware: ErrorRequestHandler = (
  err,
  req,
  res,
  next
) => {
  console.error(err);

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      ...(err.errors && { errors: err.errors })
    });

    return;
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error"
  });
};