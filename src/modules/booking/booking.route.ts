import { Router } from "express";
import { cancelBookingController, createBookingController, getMyBookingsController } from "./booking.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

router.get(
  "/",
  authMiddleware,
  getMyBookingsController
);

router.post(
  "/",
  authMiddleware,
  createBookingController
);

router.patch("/:id/cancel", authMiddleware, cancelBookingController);

export default router;