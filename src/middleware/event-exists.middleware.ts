import type { Request, Response, NextFunction } from "express";
import { pool } from "../config/db";
import { AppError } from "../utils/app-error";

export const eventExistsMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid event ID", 400);
    }

    const result = await pool.query(
      "SELECT id FROM events WHERE id = $1",
      [eventId]
    );

    if (result.rows.length === 0) {
      throw new AppError("Event not found", 404);
    }

    next();
  } catch (error) {
    next(error);
  }
};