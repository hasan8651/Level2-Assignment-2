import { z } from "zod";

export const createEventValidationSchema = z.object({
  title: z.string().min(1, "Title is required"),

  description: z.string().min(1, "Description is required"),

  category: z.string().min(1, "Category is required"),

  date: z.iso.datetime({
    message: "Invalid event date"
  }),

  location: z.string().min(1, "Location is required"),

  total_seats: z.number().int().positive("Total seats must be greater than 0"),

  price: z.number().nonnegative("Price cannot be negative")
});

export const updateEventValidationSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),

  description: z.string().min(1, "Description is required").optional(),

  category: z.string().min(1, "Category is required").optional(),

  date: z.iso.datetime({
    message: "Invalid event date"
  }).optional(),

  location: z.string().min(1, "Location is required").optional(),

  total_seats: z.number().int().positive("Total seats must be greater than 0").optional(),

  price: z.number().nonnegative("Price cannot be negative").optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field is required"
  }
);