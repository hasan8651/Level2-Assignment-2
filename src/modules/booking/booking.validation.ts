import { z } from "zod";

export const createBookingValidationSchema = z.object({
  event_id: z.number().int().positive("Invalid event ID"),
  tickets_booked: z.number().int().positive(
    "Tickets booked must be greater than 0"
  )
});
