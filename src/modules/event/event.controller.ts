
import type { Request, Response, NextFunction } from "express";
import { createEventValidationSchema, updateEventValidationSchema } from "./event.validation";
import { createEvent, deleteEvent, getAllEvents, getSingleEvent, updateEvent } from "./event.service";
import { AppError } from "../../utils/app-error";

export const createEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createEventValidationSchema.parse(req.body);

    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const result = await createEvent(
      validatedData,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};


export const getAllEventsController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const search = req.query.search;

    if (search !== undefined && typeof search !== "string") {
      throw new AppError("Invalid search parameter", 400);
    }

    const result = await getAllEvents(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};


export const getSingleEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid event ID", 400);
    }

    const result = await getSingleEvent(eventId);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};


export const updateEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid event ID", 400);
    }

    const validatedData = updateEventValidationSchema.parse(req.body);

    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const result = await updateEvent(
      eventId,
      req.user.id,
      validatedData
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};


export const deleteEventController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const eventId = Number(req.params.id);

    if (!Number.isInteger(eventId) || eventId <= 0) {
      throw new AppError("Invalid event ID", 400);
    }

    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    await deleteEvent(eventId, req.user.id);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null
    });
  } catch (error) {
    next(error);
  }
};