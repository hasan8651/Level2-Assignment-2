
import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/app-error";

export const roleMiddleware = (
  ...allowedRoles: ("attendee" | "organizer")[]
) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      next(new AppError("Unauthorized", 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new AppError("Forbidden", 403));
      return;
    }

    next();
  };
};
