
import { z } from "zod";

export const signupValidationSchema = z.object({
  name: z.string().min(1, "Name is required"),

  email: z.email("Invalid email address"),

  password: z.string().min(6, "Password must be at least 6 characters"),

  role: z.enum(["attendee", "organizer"]).optional()
});

export const loginValidationSchema = z.object({
  email: z.email("Invalid email address"),

  password: z.string().min(1, "Password is required")
});
