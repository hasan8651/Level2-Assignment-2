import type { Request, Response, NextFunction } from "express";
import { createBookingValidationSchema } from "./booking.validation";
import { cancelBooking, createBooking, getMyBookings } from "./booking.service";
import { AppError } from "../../utils/app-error";

export const createBookingController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const validatedData = createBookingValidationSchema.parse(req.body);

    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const result = await createBooking(
      validatedData,
      req.user.id
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};


export const getMyBookingsController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const result = await getMyBookings(req.user.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};

export const cancelBookingController = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError("Invalid booking ID", 400);
    }

    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    const result = await cancelBooking(
      bookingId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result
    });
  } catch (error) {
    next(error);
  }
};