
import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";
import { AppError } from "../utils/app-error";

export const authMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError("Unauthorized", 401);
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      throw new AppError("Unauthorized", 401);
    }

    const decoded = verifyToken(token);

    if (
      typeof decoded.id !== "number" ||
      !["attendee", "organizer"].includes(decoded.role)
    ) {
      throw new AppError("Unauthorized", 401);
    }

    req.user = {
      id: decoded.id,
      role: decoded.role
    };

    next();
  } catch {
    next(new AppError("Unauthorized", 401));
  }
};